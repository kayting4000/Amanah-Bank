import { getPool, sql } from '../config/database';

/**
 * Item 7: Data Retention / TTL Jobs
 * RA 10173 Principle of Proportionality — do not retain data longer than necessary.
 *
 * Schedule: run daily via setInterval or an external cron trigger.
 */

/** Anonymize unverified accounts older than 90 days (never completed KYC). */
async function purgeUnverifiedAccounts(): Promise<void> {
  const pool = await getPool();
  const result = await pool.request()
    .query<{ affected: number }>(
      `UPDATE dbo.Users
       SET email              = 'purged_' + CAST(user_id AS NVARCHAR(36)) + '@purged.invalid',
           phone_number       = 'PURGED',
           full_name          = 'Purged User',
           password_hash      = 'PURGED',
           refresh_token_hash = NULL,
           is_deleted         = 1,
           deleted_at         = SYSUTCDATETIME(),
           updated_at         = SYSUTCDATETIME()
       WHERE kyc_status = 'UNVERIFIED'
         AND is_deleted  = 0
         AND created_at  < DATEADD(DAY, -90, SYSUTCDATETIME())`,
    );
  const count = result.rowsAffected[0] ?? 0;
  if (count > 0) console.log(`[retention] Purged ${count} unverified accounts older than 90 days.`);
}

/** Delete application audit log entries older than 90 days (rolling window). */
async function purgeOldAuditLogs(): Promise<void> {
  const pool = await getPool();
  const result = await pool.request()
    .query(
      `DELETE TOP (5000) FROM dbo.AuditLogs
       WHERE created_at < DATEADD(DAY, -90, SYSUTCDATETIME())
         AND action NOT IN ('ACCOUNT_DELETED_ANONYMIZED', 'DEPOSIT_COMPLETED', 'P2P_TRANSFER', 'USER_REGISTERED')`,
    );
  const count = result.rowsAffected[0] ?? 0;
  if (count > 0) console.log(`[retention] Deleted ${count} old audit log entries.`);
}

/** Delete expired unsubscribe tokens older than 5 years. */
async function purgeOldUnsubscribeTokens(): Promise<void> {
  const pool = await getPool();
  await pool.request().query(
    `DELETE FROM dbo.UnsubscribeTokens
     WHERE created_at < DATEADD(YEAR, -5, SYSUTCDATETIME())`,
  );
}

export function startRetentionJobs(): void {
  const TWENTY_FOUR_HOURS = 24 * 60 * 60 * 1000;

  // Run once on startup, then every 24 hours
  const run = async () => {
    try {
      await purgeUnverifiedAccounts();
      await purgeOldAuditLogs();
      await purgeOldUnsubscribeTokens();
    } catch (err) {
      console.error('[retention] Job error:', err);
    }
  };

  run();
  setInterval(run, TWENTY_FOUR_HOURS);
  console.log('[retention] Data retention jobs scheduled (24h interval).');
}
