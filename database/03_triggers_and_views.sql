-- =============================================================
-- 03_triggers_and_views.sql | ITE 152.1 Digital Banking System
-- =============================================================
SET ANSI_NULLS ON;
SET QUOTED_IDENTIFIER ON;
GO

-- ── Trigger: auto-update Accounts.updated_at ──────────────────
CREATE OR ALTER TRIGGER dbo.trg_Accounts_SetUpdatedAt
ON dbo.Accounts
AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;
    IF NOT UPDATE(updated_at)
    BEGIN
        UPDATE dbo.Accounts
        SET updated_at = SYSUTCDATETIME()
        FROM dbo.Accounts a
        INNER JOIN inserted i ON i.account_id = a.account_id;
    END;
END;
GO

-- ── View: vw_AccountStatement ─────────────────────────────────
CREATE OR ALTER VIEW dbo.vw_AccountStatement AS
SELECT
    le.entry_id,
    le.account_id,
    a.account_number,
    le.entry_type,
    le.amount,
    le.running_balance,
    le.created_at                   AS entry_date,
    t.transaction_id,
    t.reference_number,
    t.transaction_type,
    t.status                        AS transaction_status,
    t.description,
    t.completed_at,
    -- Sender info
    sa.account_number               AS sender_account_number,
    su.full_name                    AS sender_name,
    -- Receiver info
    ra.account_number               AS receiver_account_number,
    ru.full_name                    AS receiver_name
FROM dbo.LedgerEntries le
JOIN dbo.Transactions  t  ON t.transaction_id  = le.transaction_id
JOIN dbo.Accounts      a  ON a.account_id      = le.account_id
LEFT JOIN dbo.Accounts sa ON sa.account_id     = t.sender_account_id
LEFT JOIN dbo.Users    su ON su.user_id        = sa.user_id
LEFT JOIN dbo.Accounts ra ON ra.account_id     = t.receiver_account_id
LEFT JOIN dbo.Users    ru ON ru.user_id        = ra.user_id;
GO
