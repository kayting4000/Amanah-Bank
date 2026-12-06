-- =============================================================
-- 06_deletion_procedure.sql | ITE 152.1 Data Erasure
-- RA 10173 Sec. 16(e) — Right to Erasure / Blocking
-- =============================================================
SET ANSI_NULLS ON;
SET QUOTED_IDENTIFIER ON;
GO

CREATE OR ALTER PROCEDURE dbo.sp_AnonymizeDeletedUser
    @UserId         UNIQUEIDENTIFIER,
    @RequestId      UNIQUEIDENTIFIER,
    @IpAddressHash  NVARCHAR(64)
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    -- Verify user exists and is not already deleted
    IF NOT EXISTS (SELECT 1 FROM dbo.Users WHERE user_id = @UserId AND is_deleted = 0)
        THROW 50020, 'User not found or already deleted.', 1;

    -- Retain financial records (BIR 10-year rule) but anonymize PII
    -- Transactions and LedgerEntries are retained as-is (financial obligation)
    -- Only Users PII is anonymized

    DECLARE @AnonymizedEmail    NVARCHAR(255) = 'deleted_' + CAST(@UserId AS NVARCHAR(36)) + '@anonymized.invalid';
    DECLARE @AnonymizedPhone    NVARCHAR(20)  = 'DELETED';
    DECLARE @AnonymizedName     NVARCHAR(150) = 'Deleted User';
    DECLARE @AnonymizedHash     NVARCHAR(255) = 'DELETED_ACCOUNT_HASH_' + CAST(@UserId AS NVARCHAR(36));

    BEGIN TRANSACTION;
    BEGIN TRY
        -- Anonymize PII in Users table
        UPDATE dbo.Users
        SET
            email              = @AnonymizedEmail,
            phone_number       = @AnonymizedPhone,
            password_hash      = @AnonymizedHash,
            full_name          = @AnonymizedName,
            refresh_token_hash = NULL,
            didit_session_id   = NULL,
            is_deleted         = 1,
            deleted_at         = SYSUTCDATETIME(),
            updated_at         = SYSUTCDATETIME()
        WHERE user_id = @UserId;

        -- Freeze account (no further transactions)
        UPDATE dbo.Accounts
        SET status     = 'CLOSED',
            updated_at = SYSUTCDATETIME()
        WHERE user_id = @UserId AND status != 'CLOSED';

        -- Revoke all consent records (mark withdrawn)
        UPDATE dbo.ConsentLogs
        SET consent_given = 0
        WHERE user_id = @UserId;

        -- Invalidate unsubscribe tokens
        UPDATE dbo.UnsubscribeTokens
        SET unsubscribed_at = SYSUTCDATETIME()
        WHERE user_id = @UserId AND unsubscribed_at IS NULL;

        -- Mark deletion request completed
        UPDATE dbo.DataDeletionRequests
        SET status       = 'COMPLETED',
            completed_at = SYSUTCDATETIME()
        WHERE request_id = @RequestId;

        -- Anonymized audit record (no PII, just the event)
        INSERT INTO dbo.AuditLogs (user_id, action, entity_name, entity_id, ip_address, metadata_json)
        VALUES (
            @UserId,
            'ACCOUNT_DELETED_ANONYMIZED',
            'Users',
            CAST(@UserId AS NVARCHAR(100)),
            @IpAddressHash,
            N'{"retained_for":"BIR_10_YEAR_RULE","pii_anonymized":true}'
        );

        COMMIT TRANSACTION;
    END TRY
    BEGIN CATCH
        ROLLBACK TRANSACTION;
        THROW;
    END CATCH;

    SELECT 'OK' AS result, SYSUTCDATETIME() AS completed_at;
END;
GO

PRINT '06_deletion_procedure.sql completed.';
GO
