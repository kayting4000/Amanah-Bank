import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { v4 as uuidv4 } from 'uuid';
import { getPool, sql, executeProcedure } from '../config/database';
import { env } from '../config/env';
import { JwtPayload, User, Account } from '../types/domain.types';
import { generateUnsubscribeToken } from './compliance.service';

// ── Zod schemas ───────────────────────────────────────────────
// Item 7: Data minimization — only collect what is strictly needed
// Item 17: Age gate — must be 18+ (RA 10173, NPC Advisory 2024-03)
export const RegisterSchema = z.object({
  email:           z.string().email(),
  phone_number:    z.string().min(10).max(20),
  password:        z.string().min(8).max(72),
  full_name:       z.string().min(2).max(150),
  date_of_birth:   z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'date_of_birth must be YYYY-MM-DD'),
  account_type:    z.enum(['SAVINGS', 'CHECKING']).default('SAVINGS'),
  // Item 6: Unbundled, explicit consent — not pre-ticked
  terms_accepted:  z.literal(true, { errorMap: () => ({ message: 'You must accept the Terms of Service and Privacy Policy' }) }),
  marketing_opt_in: z.boolean().default(false), // Optional, separate from terms
}).strict(); // Item 7: reject unexpected fields

export const LoginSchema = z.object({
  email:    z.string().email(),
  password: z.string().min(1),
});

export const RefreshSchema = z.object({
  refresh_token: z.string().min(1),
});

export type RegisterInput = z.infer<typeof RegisterSchema>;
export type LoginInput    = z.infer<typeof LoginSchema>;

// ── Token helpers ─────────────────────────────────────────────
function signAccessToken(payload: Omit<JwtPayload, 'type' | 'iat' | 'exp'>): string {
  return jwt.sign({ ...payload, type: 'access' }, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN,
  } as jwt.SignOptions);
}

function signRefreshToken(payload: Omit<JwtPayload, 'type' | 'iat' | 'exp'>): string {
  return jwt.sign({ ...payload, type: 'refresh' }, env.JWT_REFRESH_SECRET, {
    expiresIn: env.JWT_REFRESH_EXPIRES_IN,
  } as jwt.SignOptions);
}

// ── Service functions ─────────────────────────────────────────
export async function register(input: RegisterInput): Promise<{
  access_token:  string;
  refresh_token: string;
  account_number: string;
}> {
  // Item 17: Age gate — must be 18+
  const dob = new Date(input.date_of_birth);
  const today = new Date();
  const age = today.getFullYear() - dob.getFullYear() -
    (today < new Date(today.getFullYear(), dob.getMonth(), dob.getDate()) ? 1 : 0);
  if (age < 18) {
    throw Object.assign(
      new Error('You must be at least 18 years old to register. This service is not available to minors.'),
      { statusCode: 403 },
    );
  }

  const password_hash = await bcrypt.hash(input.password, 12);

  type Row = { user_id: string; account_id: string; account_number: string; email: string; full_name: string; kyc_status: string };
  const result = await executeProcedure<Row>('dbo.sp_CreateUserWithAccount', (req) => {
    req.input('Email',        sql.NVarChar(255), input.email);
    req.input('PhoneNumber',  sql.NVarChar(20),  input.phone_number);
    req.input('PasswordHash', sql.NVarChar(255), password_hash);
    req.input('FullName',     sql.NVarChar(150), input.full_name);
    req.input('AccountType',  sql.VarChar(20),   input.account_type);
  });

  const row = result.recordset[0];
  if (!row) throw new Error('Registration failed — no record returned');

  const tokenPayload = { sub: row.user_id, account_id: row.account_id, email: row.email, kyc_status: row.kyc_status as User['kyc_status'] };
  const access_token  = signAccessToken(tokenPayload);
  const refresh_token = signRefreshToken(tokenPayload);

  // Persist refresh token hash + marketing opt-in + date_of_birth
  const refresh_hash = await bcrypt.hash(refresh_token, 10);
  const pool = await getPool();
  await pool.request()
    .input('user_id',            sql.UniqueIdentifier, row.user_id)
    .input('refresh_token_hash', sql.NVarChar(255),    refresh_hash)
    .input('marketing_opt_in',   sql.Bit,              input.marketing_opt_in ? 1 : 0)
    .input('date_of_birth',      sql.Date,             input.date_of_birth)
    .query(
      `UPDATE dbo.Users
       SET refresh_token_hash = @refresh_token_hash,
           marketing_opt_in   = @marketing_opt_in,
           date_of_birth      = @date_of_birth
       WHERE user_id = @user_id`,
    );

  // Item 18: generate unsubscribe token for future marketing emails
  if (input.marketing_opt_in) {
    await generateUnsubscribeToken(row.user_id).catch(() => {/* non-fatal */});
  }

  return { access_token, refresh_token, account_number: row.account_number };
}

export async function login(input: LoginInput): Promise<{
  access_token:  string;
  refresh_token: string;
}> {
  const pool = await getPool();
  // Item 20: block deleted accounts from logging in
  const result = await pool.request()
    .input('email', sql.NVarChar(255), input.email)
    .query<User & { password_hash: string; account_id: string }>(
      `SELECT u.user_id, u.email, u.password_hash, u.kyc_status,
              a.account_id
       FROM dbo.Users    u
       JOIN dbo.Accounts a ON a.user_id = u.user_id AND a.status = 'ACTIVE'
       WHERE u.email = @email AND u.is_deleted = 0`,
    );

  const row = result.recordset[0];
  if (!row) throw Object.assign(new Error('Invalid email or password'), { statusCode: 401 });

  const valid = await bcrypt.compare(input.password, row.password_hash);
  if (!valid) throw Object.assign(new Error('Invalid email or password'), { statusCode: 401 });

  const tokenPayload = { sub: row.user_id, account_id: row.account_id, email: row.email, kyc_status: row.kyc_status };
  const access_token  = signAccessToken(tokenPayload);
  const refresh_token = signRefreshToken(tokenPayload);

  const refresh_hash = await bcrypt.hash(refresh_token, 10);
  await pool.request()
    .input('user_id',            sql.UniqueIdentifier, row.user_id)
    .input('refresh_token_hash', sql.NVarChar(255),    refresh_hash)
    .query('UPDATE dbo.Users SET refresh_token_hash = @refresh_token_hash WHERE user_id = @user_id');

  return { access_token, refresh_token };
}

export async function refreshTokens(refreshToken: string): Promise<{
  access_token:  string;
  refresh_token: string;
}> {
  let decoded: JwtPayload;
  try {
    decoded = jwt.verify(refreshToken, env.JWT_REFRESH_SECRET) as JwtPayload;
  } catch {
    throw Object.assign(new Error('Invalid or expired refresh token'), { statusCode: 401 });
  }
  if (decoded.type !== 'refresh') throw Object.assign(new Error('Invalid token type'), { statusCode: 401 });

  const pool = await getPool();
  const result = await pool.request()
    .input('user_id', sql.UniqueIdentifier, decoded.sub)
    .query<{ refresh_token_hash: string; kyc_status: string; account_id: string }>(
      `SELECT u.refresh_token_hash, u.kyc_status, a.account_id
       FROM dbo.Users    u
       JOIN dbo.Accounts a ON a.user_id = u.user_id AND a.status = 'ACTIVE'
       WHERE u.user_id = @user_id AND u.is_deleted = 0`,
    );

  const row = result.recordset[0];
  if (!row?.refresh_token_hash) throw Object.assign(new Error('Session expired'), { statusCode: 401 });

  const valid = await bcrypt.compare(refreshToken, row.refresh_token_hash);
  if (!valid) throw Object.assign(new Error('Invalid refresh token'), { statusCode: 401 });

  const tokenPayload = { sub: decoded.sub, account_id: row.account_id, email: decoded.email, kyc_status: row.kyc_status as User['kyc_status'] };
  const access_token  = signAccessToken(tokenPayload);
  const new_refresh   = signRefreshToken(tokenPayload);

  const new_hash = await bcrypt.hash(new_refresh, 10);
  await pool.request()
    .input('user_id',            sql.UniqueIdentifier, decoded.sub)
    .input('refresh_token_hash', sql.NVarChar(255),    new_hash)
    .query('UPDATE dbo.Users SET refresh_token_hash = @refresh_token_hash WHERE user_id = @user_id');

  return { access_token, refresh_token: new_refresh };
}

export async function getMe(userId: string): Promise<{ user: Omit<User, 'password_hash' | 'refresh_token_hash'>; account: Account }> {
  const pool = await getPool();
  const result = await pool.request()
    .input('user_id', sql.UniqueIdentifier, userId)
    .query<User & Account>(
      `SELECT u.user_id, u.email, u.phone_number, u.full_name, u.kyc_status,
              u.didit_session_id, u.kyc_updated_at, u.created_at, u.updated_at,
              a.account_id, a.account_number, a.account_type,
              CAST(a.balance AS NVARCHAR(30)) AS balance,
              a.currency, a.status AS account_status, a.created_at AS account_created_at
       FROM dbo.Users    u
       JOIN dbo.Accounts a ON a.user_id = u.user_id AND a.status = 'ACTIVE'
       WHERE u.user_id = @user_id`,
    );

  const row = result.recordset[0];
  if (!row) throw Object.assign(new Error('User not found'), { statusCode: 404 });

  return {
    user: {
      user_id:          row.user_id,
      email:            row.email,
      phone_number:     row.phone_number,
      full_name:        row.full_name,
      kyc_status:       row.kyc_status,
      didit_session_id: row.didit_session_id,
      kyc_updated_at:   row.kyc_updated_at,
      created_at:       row.created_at,
      updated_at:       row.updated_at,
    },
    account: {
      account_id:     row.account_id,
      user_id:        row.user_id,
      account_number: row.account_number,
      account_type:   row.account_type,
      currency:       row.currency,
      balance:        row.balance,
      status:         'ACTIVE',
      created_at:     row.account_created_at ?? row.created_at,
      updated_at:     row.updated_at,
    },
  };
}
