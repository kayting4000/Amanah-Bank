import axios from 'axios';
import { getPool, sql } from '../config/database';
import { env } from '../config/env';
import { DidItSessionResponse, DidItWebhookPayload } from '../types/didit.types';
import { User } from '../types/domain.types';

export async function createVerificationSession(userId: string): Promise<{
  sessionId:       string;
  verificationUrl: string;
  status:          string;
}> {
  const callbackUrl = `${env.APP_URL}/api/v1/kyc/webhook`;

  const response = await axios.post<DidItSessionResponse>(
    'https://verification.didit.me/v1/session/',
    {
      workflow_id:  env.DIDIT_WORKFLOW_ID,
      vendor_data:  userId,
      callback:     callbackUrl,
    },
    {
      headers: {
        'x-api-key':    env.DIDIT_API_KEY,
        'Content-Type': 'application/json',
      },
    },
  );

  const { session_id, verification_url, status } = response.data;

  // Persist session id and set status to PENDING
  const pool = await getPool();
  await pool.request()
    .input('user_id',          sql.UniqueIdentifier, userId)
    .input('didit_session_id', sql.NVarChar(128),    session_id)
    .query(
      `UPDATE dbo.Users
       SET didit_session_id = @didit_session_id,
           kyc_status       = 'PENDING',
           kyc_updated_at   = SYSUTCDATETIME(),
           updated_at       = SYSUTCDATETIME()
       WHERE user_id = @user_id`,
    );

  return { sessionId: session_id, verificationUrl: verification_url, status };
}

export async function getKycStatus(userId: string): Promise<{ kyc_status: User['kyc_status']; kyc_updated_at: Date | null }> {
  const pool = await getPool();
  const result = await pool.request()
    .input('user_id', sql.UniqueIdentifier, userId)
    .query<{ kyc_status: User['kyc_status']; kyc_updated_at: Date | null }>(
      'SELECT kyc_status, kyc_updated_at FROM dbo.Users WHERE user_id = @user_id',
    );
  const row = result.recordset[0];
  if (!row) throw Object.assign(new Error('User not found'), { statusCode: 404 });
  return row;
}

export async function handleDiditWebhook(payload: DidItWebhookPayload): Promise<void> {
  const pool = await getPool();

  // Idempotency check
  const existing = await pool.request()
    .input('provider',          sql.VarChar(20),    'DIDIT')
    .input('external_event_id', sql.NVarChar(150),  payload.session_id)
    .query('SELECT 1 FROM dbo.WebhookEvents WHERE provider = @provider AND external_event_id = @external_event_id');

  if (existing.recordset.length > 0) return;

  // Map Didit status to our kyc_status
  const kycStatus: User['kyc_status'] =
    payload.status === 'Approved'                          ? 'VERIFIED'  :
    payload.status === 'Declined' || payload.status === 'Rejected' ? 'REJECTED'  :
    'PENDING';

  // Find user by session_id or vendor_data (user_id)
  const userResult = await pool.request()
    .input('session_id',  sql.NVarChar(128), payload.session_id)
    .input('vendor_data', sql.NVarChar(128), payload.vendor_data)
    .query<{ user_id: string }>(
      `SELECT user_id FROM dbo.Users
       WHERE didit_session_id = @session_id OR CAST(user_id AS NVARCHAR(128)) = @vendor_data`,
    );

  const user = userResult.recordset[0];
  if (!user) return; // Unknown session — ignore

  await pool.request()
    .input('user_id',    sql.UniqueIdentifier, user.user_id)
    .input('kyc_status', sql.VarChar(20),      kycStatus)
    .query(
      `UPDATE dbo.Users
       SET kyc_status     = @kyc_status,
           kyc_updated_at = SYSUTCDATETIME(),
           updated_at     = SYSUTCDATETIME()
       WHERE user_id = @user_id`,
    );

  // Record webhook event for idempotency
  await pool.request()
    .input('provider',          sql.VarChar(20),       'DIDIT')
    .input('external_event_id', sql.NVarChar(150),     payload.session_id)
    .input('event_type',        sql.NVarChar(100),     payload.event_type)
    .input('payload_json',      sql.NVarChar(sql.MAX), JSON.stringify(payload))
    .query(
      `INSERT INTO dbo.WebhookEvents (provider, external_event_id, event_type, payload_json)
       VALUES (@provider, @external_event_id, @event_type, @payload_json)`,
    );
}
