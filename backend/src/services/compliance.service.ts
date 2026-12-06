import crypto from 'crypto';
import { v4 as uuidv4 } from 'uuid';
import { z } from 'zod';
import { getPool, sql, executeProcedure } from '../config/database';

// ── Helpers ───────────────────────────────────────────────────
function sha256(value: string): string {
  return crypto.createHash('sha256').update(value).digest('hex');
}

// ── Consent Logging (Item 6) ──────────────────────────────────
export const ConsentLogSchema = z.object({
  purpose:        z.string().min(1).max(100),
  consent_given:  z.boolean(),
  policy_version: z.string().min(1).max(20),
  source_url:     z.string().max(500),
});

export async function logConsent(opts: {
  userId:        string | null;
  subjectEmail:  string;
  purpose:       string;
  consentGiven:  boolean;
  policyVersion: string;
  sourceUrl:     string;
  ipAddress:     string;
  userAgent:     string | undefined;
}): Promise<void> {
  const pool = await getPool();
  await pool.request()
    .input('user_id',         sql.UniqueIdentifier, opts.userId)
    .input('subject_hash',    sql.NVarChar(64),     sha256(opts.subjectEmail))
    .input('purpose',         sql.NVarChar(100),    opts.purpose)
    .input('consent_given',   sql.Bit,              opts.consentGiven ? 1 : 0)
    .input('policy_version',  sql.NVarChar(20),     opts.policyVersion)
    .input('source_url',      sql.NVarChar(500),    opts.sourceUrl)
    .input('ip_address_hash', sql.NVarChar(64),     sha256(opts.ipAddress))
    .input('user_agent',      sql.NVarChar(500),    opts.userAgent ?? null)
    .query(
      `INSERT INTO dbo.ConsentLogs
         (user_id, subject_hash, purpose, consent_given, policy_version, source_url, ip_address_hash, user_agent)
       VALUES
         (@user_id, @subject_hash, @purpose, @consent_given, @policy_version, @source_url, @ip_address_hash, @user_agent)`,
    );
}

// ── Unsubscribe (Item 18) ─────────────────────────────────────
export async function generateUnsubscribeToken(userId: string): Promise<string> {
  const rawToken = uuidv4() + uuidv4(); // 72-char entropy
  const tokenHash = sha256(rawToken);
  const pool = await getPool();
  await pool.request()
    .input('user_id',    sql.UniqueIdentifier, userId)
    .input('token_hash', sql.NVarChar(64),     tokenHash)
    .query(
      `INSERT INTO dbo.UnsubscribeTokens (user_id, token_hash)
       VALUES (@user_id, @token_hash)`,
    );
  return rawToken;
}

export async function processUnsubscribe(rawToken: string): Promise<{ email: string }> {
  const tokenHash = sha256(rawToken);
  const pool = await getPool();

  const result = await pool.request()
    .input('token_hash', sql.NVarChar(64), tokenHash)
    .query<{ user_id: string; email: string; unsubscribed_at: Date | null }>(
      `SELECT ut.user_id, u.email, ut.unsubscribed_at
       FROM dbo.UnsubscribeTokens ut
       JOIN dbo.Users u ON u.user_id = ut.user_id
       WHERE ut.token_hash = @token_hash`,
    );

  const row = result.recordset[0];
  if (!row) throw Object.assign(new Error('Invalid or expired unsubscribe token'), { statusCode: 400 });
  if (row.unsubscribed_at) return { email: row.email }; // idempotent

  await pool.request()
    .input('token_hash', sql.NVarChar(64), tokenHash)
    .query(
      `UPDATE dbo.UnsubscribeTokens
       SET unsubscribed_at = SYSUTCDATETIME()
       WHERE token_hash = @token_hash`,
    );

  // Update marketing opt-in flag
  await pool.request()
    .input('user_id', sql.UniqueIdentifier, row.user_id)
    .query(`UPDATE dbo.Users SET marketing_opt_in = 0, updated_at = SYSUTCDATETIME() WHERE user_id = @user_id`);

  // Log consent withdrawal
  await logConsent({
    userId:        row.user_id,
    subjectEmail:  row.email,
    purpose:       'marketing',
    consentGiven:  false,
    policyVersion: '1.0',
    sourceUrl:     '/unsubscribe',
    ipAddress:     'unsubscribe-link',
    userAgent:     undefined,
  });

  return { email: row.email };
}

// ── Data Deletion (Item 20) ───────────────────────────────────
export const DeletionRequestSchema = z.object({
  email:  z.string().email(),
  reason: z.string().max(500).optional(),
});

export async function submitDeletionRequest(opts: {
  userId:    string | null;
  email:     string;
  source:    'IN_APP' | 'WEB_FORM';
  ipAddress: string;
  notes?:    string;
}): Promise<string> {
  const pool = await getPool();
  const requestId = uuidv4();

  await pool.request()
    .input('request_id',      sql.UniqueIdentifier, requestId)
    .input('user_id',         sql.UniqueIdentifier, opts.userId)
    .input('email_hash',      sql.NVarChar(64),     sha256(opts.email))
    .input('request_source',  sql.VarChar(20),      opts.source)
    .input('ip_address_hash', sql.NVarChar(64),     sha256(opts.ipAddress))
    .input('notes',           sql.NVarChar(500),    opts.notes ?? null)
    .query(
      `INSERT INTO dbo.DataDeletionRequests
         (request_id, user_id, email_hash, request_source, ip_address_hash, notes)
       VALUES
         (@request_id, @user_id, @email_hash, @request_source, @ip_address_hash, @notes)`,
    );

  return requestId;
}

export async function executeAccountDeletion(
  userId:    string,
  requestId: string,
  ipAddress: string,
): Promise<void> {
  type Row = { result: string };
  await executeProcedure<Row>('dbo.sp_AnonymizeDeletedUser', (req) => {
    req.input('UserId',        sql.UniqueIdentifier, userId);
    req.input('RequestId',     sql.UniqueIdentifier, requestId);
    req.input('IpAddressHash', sql.NVarChar(64),     sha256(ipAddress));
  });
}
