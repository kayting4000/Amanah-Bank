-- =============================================================
-- 01_schema.sql | ITE 152.1 Digital Banking System
-- Target: Azure SQL Database / SQL Server 2022
-- =============================================================
SET ANSI_NULLS ON;
SET QUOTED_IDENTIFIER ON;
GO

-- ── Users ─────────────────────────────────────────────────────
CREATE TABLE dbo.Users (
    user_id            UNIQUEIDENTIFIER  NOT NULL DEFAULT NEWID(),
    email              NVARCHAR(255)     NOT NULL,
    phone_number       NVARCHAR(20)      NOT NULL,
    password_hash      NVARCHAR(255)     NOT NULL,
    full_name          NVARCHAR(150)     NOT NULL,
    kyc_status         VARCHAR(20)       NOT NULL DEFAULT 'UNVERIFIED'
                           CONSTRAINT chk_users_kyc CHECK (kyc_status IN ('UNVERIFIED','PENDING','VERIFIED','REJECTED')),
    didit_session_id   NVARCHAR(128)     NULL,
    kyc_updated_at     DATETIME2         NULL,
    refresh_token_hash NVARCHAR(255)     NULL,
    created_at         DATETIME2         NOT NULL DEFAULT SYSUTCDATETIME(),
    updated_at         DATETIME2         NOT NULL DEFAULT SYSUTCDATETIME(),
    CONSTRAINT pk_users       PRIMARY KEY (user_id),
    CONSTRAINT uq_users_email UNIQUE (email),
    CONSTRAINT uq_users_phone UNIQUE (phone_number)
);
GO

-- ── Accounts ──────────────────────────────────────────────────
CREATE TABLE dbo.Accounts (
    account_id     UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID(),
    user_id        UNIQUEIDENTIFIER NOT NULL,
    account_number VARCHAR(12)      NOT NULL,
    account_type   VARCHAR(20)      NOT NULL DEFAULT 'SAVINGS'
                       CONSTRAINT chk_acct_type CHECK (account_type IN ('SAVINGS','CHECKING')),
    currency       CHAR(3)          NOT NULL DEFAULT 'PHP',
    balance        DECIMAL(18,4)    NOT NULL DEFAULT 0.0000
                       CONSTRAINT chk_acct_balance CHECK (balance >= 0.0000),
    status         VARCHAR(20)      NOT NULL DEFAULT 'ACTIVE'
                       CONSTRAINT chk_acct_status CHECK (status IN ('ACTIVE','FROZEN','CLOSED')),
    created_at     DATETIME2        NOT NULL DEFAULT SYSUTCDATETIME(),
    updated_at     DATETIME2        NOT NULL DEFAULT SYSUTCDATETIME(),
    CONSTRAINT pk_accounts          PRIMARY KEY (account_id),
    CONSTRAINT uq_account_number    UNIQUE (account_number),
    CONSTRAINT fk_accounts_user     FOREIGN KEY (user_id) REFERENCES dbo.Users(user_id)
);
GO

-- ── Transactions ──────────────────────────────────────────────
CREATE TABLE dbo.Transactions (
    transaction_id      UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID(),
    reference_number    VARCHAR(32)      NOT NULL,
    sender_account_id   UNIQUEIDENTIFIER NULL,
    receiver_account_id UNIQUEIDENTIFIER NULL,
    transaction_type    VARCHAR(30)      NOT NULL
                            CONSTRAINT chk_txn_type CHECK (transaction_type IN ('DEPOSIT_PAYMONGO','WITHDRAWAL','P2P_TRANSFER')),
    amount              DECIMAL(18,4)    NOT NULL
                            CONSTRAINT chk_txn_amount CHECK (amount > 0.0000),
    fee                 DECIMAL(18,4)    NOT NULL DEFAULT 0.0000
                            CONSTRAINT chk_txn_fee CHECK (fee >= 0.0000),
    status              VARCHAR(20)      NOT NULL
                            CONSTRAINT chk_txn_status CHECK (status IN ('PENDING','COMPLETED','FAILED')),
    external_gateway_id NVARCHAR(128)    NULL,
    description         NVARCHAR(255)    NULL,
    created_at          DATETIME2        NOT NULL DEFAULT SYSUTCDATETIME(),
    completed_at        DATETIME2        NULL,
    CONSTRAINT pk_transactions       PRIMARY KEY (transaction_id),
    CONSTRAINT uq_reference_number   UNIQUE (reference_number),
    CONSTRAINT fk_txn_sender   FOREIGN KEY (sender_account_id)   REFERENCES dbo.Accounts(account_id),
    CONSTRAINT fk_txn_receiver FOREIGN KEY (receiver_account_id) REFERENCES dbo.Accounts(account_id)
);
GO

-- Filtered unique index for idempotency on external_gateway_id
CREATE UNIQUE NONCLUSTERED INDEX uix_txn_external_gateway_id
    ON dbo.Transactions(external_gateway_id)
    WHERE external_gateway_id IS NOT NULL;
GO

-- ── LedgerEntries ─────────────────────────────────────────────
CREATE TABLE dbo.LedgerEntries (
    entry_id        BIGINT           NOT NULL IDENTITY(1,1),
    transaction_id  UNIQUEIDENTIFIER NOT NULL,
    account_id      UNIQUEIDENTIFIER NOT NULL,
    entry_type      VARCHAR(10)      NOT NULL
                        CONSTRAINT chk_entry_type CHECK (entry_type IN ('DEBIT','CREDIT')),
    amount          DECIMAL(18,4)    NOT NULL
                        CONSTRAINT chk_entry_amount CHECK (amount > 0.0000),
    running_balance DECIMAL(18,4)    NOT NULL
                        CONSTRAINT chk_entry_running CHECK (running_balance >= 0.0000),
    created_at      DATETIME2        NOT NULL DEFAULT SYSUTCDATETIME(),
    CONSTRAINT pk_ledger      PRIMARY KEY (entry_id),
    CONSTRAINT fk_ledger_txn  FOREIGN KEY (transaction_id) REFERENCES dbo.Transactions(transaction_id),
    CONSTRAINT fk_ledger_acct FOREIGN KEY (account_id)     REFERENCES dbo.Accounts(account_id)
);
GO

-- ── WebhookEvents ─────────────────────────────────────────────
CREATE TABLE dbo.WebhookEvents (
    event_id          UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID(),
    provider          VARCHAR(20)      NOT NULL
                          CONSTRAINT chk_wh_provider CHECK (provider IN ('PAYMONGO','DIDIT')),
    external_event_id NVARCHAR(150)    NOT NULL,
    event_type        NVARCHAR(100)    NOT NULL,
    payload_json      NVARCHAR(MAX)    NOT NULL,
    processed_at      DATETIME2        NOT NULL DEFAULT SYSUTCDATETIME(),
    CONSTRAINT pk_webhook_events PRIMARY KEY (event_id),
    CONSTRAINT uq_webhook_provider_event UNIQUE (provider, external_event_id)
);
GO

-- ── AuditLogs ─────────────────────────────────────────────────
CREATE TABLE dbo.AuditLogs (
    log_id        BIGINT           NOT NULL IDENTITY(1,1),
    user_id       UNIQUEIDENTIFIER NULL,
    action        NVARCHAR(100)    NOT NULL,
    entity_name   NVARCHAR(50)     NOT NULL,
    entity_id     NVARCHAR(100)    NULL,
    metadata_json NVARCHAR(MAX)    NULL,
    ip_address    NVARCHAR(64)     NULL,
    created_at    DATETIME2        NOT NULL DEFAULT SYSUTCDATETIME(),
    CONSTRAINT pk_audit PRIMARY KEY (log_id)
);
GO

-- ── Non-clustered indexes ──────────────────────────────────────
CREATE NONCLUSTERED INDEX ix_accounts_user_id         ON dbo.Accounts(user_id);
CREATE NONCLUSTERED INDEX ix_txn_sender_account       ON dbo.Transactions(sender_account_id);
CREATE NONCLUSTERED INDEX ix_txn_receiver_account     ON dbo.Transactions(receiver_account_id);
CREATE NONCLUSTERED INDEX ix_txn_created_at           ON dbo.Transactions(created_at DESC);
CREATE NONCLUSTERED INDEX ix_ledger_account_created   ON dbo.LedgerEntries(account_id, created_at DESC);
CREATE NONCLUSTERED INDEX ix_ledger_transaction_id    ON dbo.LedgerEntries(transaction_id);
CREATE NONCLUSTERED INDEX ix_audit_user_id            ON dbo.AuditLogs(user_id);
GO
