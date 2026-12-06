-- =============================================================
-- 05_compliance_migrations.sql | ITE 152.1 Compliance Layer
-- RA 10173, NPC Circular 2023-04, NPC Circular 2023-06
-- =============================================================
SET ANSI_NULLS ON;
SET QUOTED_IDENTIFIER ON;
GO

-- ── ConsentLogs (Item 6: NPC Circular 2023-04 demonstrable consent) ──
IF NOT EXISTS (SELECT 1 FROM sys.tables WHERE name = 'ConsentLogs' AND schema_id = SCHEMA_ID('dbo'))
BEGIN
    CREATE TABLE dbo.ConsentLogs (
        log_id           BIGINT           NOT NULL IDENTITY(1,1),
        user_id          UNIQUEIDENTIFIER NULL,          -- NULL for pre-auth consent
        subject_hash     NVARCHAR(64)     NOT NULL,      -- SHA-256 of email or device ID
        purpose          NVARCHAR(100)    NOT NULL,      -- e.g. 'terms_v1', 'marketing', 'kyc_data'
        consent_given    BIT              NOT NULL,
        policy_version   NVARCHAR(20)     NOT NULL,
        source_url       NVARCHAR(500)    NOT NULL,
        ip_address_hash  NVARCHAR(64)     NOT NULL,      -- SHA-256 of IP
        user_agent       NVARCHAR(500)    NULL,
        created_at       DATETIME2        NOT NULL DEFAULT SYSUTCDATETIME(),
        CONSTRAINT pk_consent_logs PRIMARY KEY (log_id)
    );
    CREATE NONCLUSTERED INDEX ix_consent_user_id  ON dbo.ConsentLogs(user_id);
    CREATE NONCLUSTERED INDEX ix_consent_subject  ON dbo.ConsentLogs(subject_hash);
    PRINT 'ConsentLogs table created.';
END;
GO

-- ── UnsubscribeTokens (Item 18: RA 10173 Right to Object) ────────────
IF NOT EXISTS (SELECT 1 FROM sys.tables WHERE name = 'UnsubscribeTokens' AND schema_id = SCHEMA_ID('dbo'))
BEGIN
    CREATE TABLE dbo.UnsubscribeTokens (
        token_id         UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID(),
        user_id          UNIQUEIDENTIFIER NOT NULL,
        token_hash       NVARCHAR(64)     NOT NULL,      -- SHA-256 of the raw token
        unsubscribed_at  DATETIME2        NULL,          -- NULL = not yet used
        created_at       DATETIME2        NOT NULL DEFAULT SYSUTCDATETIME(),
        CONSTRAINT pk_unsub_tokens PRIMARY KEY (token_id),
        CONSTRAINT uq_unsub_token_hash UNIQUE (token_hash),
        CONSTRAINT fk_unsub_user FOREIGN KEY (user_id) REFERENCES dbo.Users(user_id)
    );
    PRINT 'UnsubscribeTokens table created.';
END;
GO

-- ── DataDeletionRequests (Item 20: RA 10173 Sec. 16(e) Right to Erasure) ──
IF NOT EXISTS (SELECT 1 FROM sys.tables WHERE name = 'DataDeletionRequests' AND schema_id = SCHEMA_ID('dbo'))
BEGIN
    CREATE TABLE dbo.DataDeletionRequests (
        request_id       UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID(),
        user_id          UNIQUEIDENTIFIER NULL,          -- NULL for unauthenticated web requests
        email_hash       NVARCHAR(64)     NOT NULL,      -- SHA-256 of requester email
        request_source   VARCHAR(20)      NOT NULL
                             CONSTRAINT chk_del_source CHECK (request_source IN ('IN_APP','WEB_FORM')),
        status           VARCHAR(20)      NOT NULL DEFAULT 'PENDING'
                             CONSTRAINT chk_del_status CHECK (status IN ('PENDING','PROCESSING','COMPLETED','REJECTED')),
        ip_address_hash  NVARCHAR(64)     NOT NULL,
        notes            NVARCHAR(500)    NULL,
        requested_at     DATETIME2        NOT NULL DEFAULT SYSUTCDATETIME(),
        completed_at     DATETIME2        NULL,
        CONSTRAINT pk_deletion_requests PRIMARY KEY (request_id)
    );
    CREATE NONCLUSTERED INDEX ix_del_req_user_id ON dbo.DataDeletionRequests(user_id);
    PRINT 'DataDeletionRequests table created.';
END;
GO

-- ── Add marketing_opt_in & is_deleted columns to Users ───────────────
IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('dbo.Users') AND name = 'marketing_opt_in')
BEGIN
    ALTER TABLE dbo.Users ADD marketing_opt_in BIT NOT NULL DEFAULT 0;
    PRINT 'Added marketing_opt_in to Users.';
END;
GO

IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('dbo.Users') AND name = 'is_deleted')
BEGIN
    ALTER TABLE dbo.Users ADD is_deleted BIT NOT NULL DEFAULT 0;
    PRINT 'Added is_deleted to Users.';
END;
GO

IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('dbo.Users') AND name = 'deleted_at')
BEGIN
    ALTER TABLE dbo.Users ADD deleted_at DATETIME2 NULL;
    PRINT 'Added deleted_at to Users.';
END;
GO

IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('dbo.Users') AND name = 'date_of_birth')
BEGIN
    ALTER TABLE dbo.Users ADD date_of_birth DATE NULL;
    PRINT 'Added date_of_birth to Users (age verification).';
END;
GO

PRINT '05_compliance_migrations.sql completed.';
GO
