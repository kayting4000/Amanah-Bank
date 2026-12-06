-- =============================================================
-- 04_seed.sql | ITE 152.1 Digital Banking System
-- Idempotent seed — safe to re-run
-- =============================================================
SET NOCOUNT ON;
SET XACT_ABORT ON;
GO

-- ── Verified demo user (password: Demo@1234) ──────────────────
IF NOT EXISTS (SELECT 1 FROM dbo.Users WHERE email = 'juan@ite152.dev')
BEGIN
    DECLARE @UserId1    UNIQUEIDENTIFIER = NEWID();
    DECLARE @AccountId1 UNIQUEIDENTIFIER = NEWID();
    DECLARE @TxnId1     UNIQUEIDENTIFIER = NEWID();

    INSERT INTO dbo.Users
        (user_id, email, phone_number, password_hash, full_name, kyc_status, kyc_updated_at)
    VALUES
        (@UserId1, 'juan@ite152.dev', '+639171234567',
         -- bcrypt hash of 'Demo@1234' (cost 12)
         '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBpj2oBkKFHxKi',
         'Juan dela Cruz', 'VERIFIED', SYSUTCDATETIME());

    INSERT INTO dbo.Accounts
        (account_id, user_id, account_number, account_type, balance)
    VALUES
        (@AccountId1, @UserId1, '101234567890', 'SAVINGS', 5000.0000);

    -- Seed deposit transaction + ledger entry
    INSERT INTO dbo.Transactions
        (transaction_id, reference_number, receiver_account_id, transaction_type,
         amount, status, description, completed_at)
    VALUES
        (@TxnId1, 'SEED-DEP-0001', @AccountId1, 'DEPOSIT_PAYMONGO',
         5000.0000, 'COMPLETED', 'Initial seed deposit', SYSUTCDATETIME());

    INSERT INTO dbo.LedgerEntries (transaction_id, account_id, entry_type, amount, running_balance)
    VALUES (@TxnId1, @AccountId1, 'CREDIT', 5000.0000, 5000.0000);

    PRINT 'Seed user 1 (VERIFIED) created: juan@ite152.dev';
END;
GO

-- ── Unverified demo user (password: Demo@1234) ────────────────
IF NOT EXISTS (SELECT 1 FROM dbo.Users WHERE email = 'maria@ite152.dev')
BEGIN
    DECLARE @UserId2    UNIQUEIDENTIFIER = NEWID();
    DECLARE @AccountId2 UNIQUEIDENTIFIER = NEWID();

    INSERT INTO dbo.Users
        (user_id, email, phone_number, password_hash, full_name, kyc_status)
    VALUES
        (@UserId2, 'maria@ite152.dev', '+639289876543',
         '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBpj2oBkKFHxKi',
         'Maria Santos', 'UNVERIFIED');

    INSERT INTO dbo.Accounts
        (account_id, user_id, account_number, account_type, balance)
    VALUES
        (@AccountId2, @UserId2, '109876543210', 'SAVINGS', 0.0000);

    PRINT 'Seed user 2 (UNVERIFIED) created: maria@ite152.dev';
END;
GO

PRINT 'Seed script completed.';
GO
