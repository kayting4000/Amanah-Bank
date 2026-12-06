-- =============================================================
-- 02_stored_procedures.sql | ITE 152.1 Digital Banking System
-- =============================================================
SET ANSI_NULLS ON;
SET QUOTED_IDENTIFIER ON;
GO

-- ── sp_CreateUserWithAccount ───────────────────────────────────
CREATE OR ALTER PROCEDURE dbo.sp_CreateUserWithAccount
    @Email        NVARCHAR(255),
    @PhoneNumber  NVARCHAR(20),
    @PasswordHash NVARCHAR(255),
    @FullName     NVARCHAR(150),
    @AccountType  VARCHAR(20) = 'SAVINGS'
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    DECLARE @UserId        UNIQUEIDENTIFIER = NEWID();
    DECLARE @AccountId     UNIQUEIDENTIFIER = NEWID();
    DECLARE @AccountNumber VARCHAR(12);
    DECLARE @Attempt       INT = 0;

    -- Generate unique 12-digit account number starting with '10'
    WHILE @Attempt < 10
    BEGIN
        SET @AccountNumber = '10' + RIGHT('0000000000' + CAST(ABS(CHECKSUM(NEWID())) % 10000000000 AS VARCHAR), 10);
        IF NOT EXISTS (SELECT 1 FROM dbo.Accounts WHERE account_number = @AccountNumber)
            BREAK;
        SET @Attempt = @Attempt + 1;
    END;

    IF @Attempt = 10
        THROW 50010, 'Could not generate unique account number after 10 attempts.', 1;

    BEGIN TRANSACTION;
    BEGIN TRY
        INSERT INTO dbo.Users (user_id, email, phone_number, password_hash, full_name)
        VALUES (@UserId, @Email, @PhoneNumber, @PasswordHash, @FullName);

        INSERT INTO dbo.Accounts (account_id, user_id, account_number, account_type)
        VALUES (@AccountId, @UserId, @AccountNumber, @AccountType);

        INSERT INTO dbo.AuditLogs (user_id, action, entity_name, entity_id, metadata_json)
        VALUES (@UserId, 'USER_REGISTERED', 'Users', CAST(@UserId AS NVARCHAR(100)),
                N'{"email":"' + @Email + N'","account_number":"' + @AccountNumber + N'"}');

        COMMIT TRANSACTION;
    END TRY
    BEGIN CATCH
        ROLLBACK TRANSACTION;
        THROW;
    END CATCH;

    SELECT
        u.user_id, u.email, u.full_name, u.kyc_status,
        a.account_id, a.account_number, a.account_type, a.balance, a.currency, a.status
    FROM dbo.Users    u
    JOIN dbo.Accounts a ON a.user_id = u.user_id
    WHERE u.user_id = @UserId;
END;
GO

-- ── sp_InitiatePayMongoDeposit ────────────────────────────────
CREATE OR ALTER PROCEDURE dbo.sp_InitiatePayMongoDeposit
    @UserId            UNIQUEIDENTIFIER,
    @Amount            DECIMAL(18,4),
    @ReferenceNumber   VARCHAR(32),
    @CheckoutSessionId NVARCHAR(128),
    @Description       NVARCHAR(255) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    DECLARE @AccountId UNIQUEIDENTIFIER;
    SELECT @AccountId = account_id
    FROM dbo.Accounts
    WHERE user_id = @UserId AND status = 'ACTIVE';

    IF @AccountId IS NULL
        THROW 50005, 'No active account found for this user.', 1;

    DECLARE @TransactionId UNIQUEIDENTIFIER = NEWID();

    INSERT INTO dbo.Transactions
        (transaction_id, reference_number, receiver_account_id, transaction_type,
         amount, status, external_gateway_id, description)
    VALUES
        (@TransactionId, @ReferenceNumber, @AccountId, 'DEPOSIT_PAYMONGO',
         @Amount, 'PENDING', @CheckoutSessionId, @Description);

    SELECT
        t.transaction_id, t.reference_number, t.transaction_type,
        t.amount, t.status, t.external_gateway_id, t.created_at
    FROM dbo.Transactions t
    WHERE t.transaction_id = @TransactionId;
END;
GO

-- ── sp_CompletePayMongoDeposit ────────────────────────────────
CREATE OR ALTER PROCEDURE dbo.sp_CompletePayMongoDeposit
    @CheckoutSessionId NVARCHAR(128),
    @ExternalEventId   NVARCHAR(150),
    @PayloadJson       NVARCHAR(MAX),
    @PaidAmount        DECIMAL(18,4) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    -- Idempotency: already processed this webhook event
    IF EXISTS (
        SELECT 1 FROM dbo.WebhookEvents
        WHERE provider = 'PAYMONGO' AND external_event_id = @ExternalEventId
    )
    BEGIN
        SELECT 'ALREADY_PROCESSED' AS result; RETURN;
    END;

    DECLARE @TransactionId  UNIQUEIDENTIFIER;
    DECLARE @AccountId      UNIQUEIDENTIFIER;
    DECLARE @TxnStatus      VARCHAR(20);
    DECLARE @TxnAmount      DECIMAL(18,4);

    SELECT
        @TransactionId = transaction_id,
        @AccountId     = receiver_account_id,
        @TxnStatus     = status,
        @TxnAmount     = amount
    FROM dbo.Transactions
    WHERE external_gateway_id = @CheckoutSessionId AND transaction_type = 'DEPOSIT_PAYMONGO';

    IF @TransactionId IS NULL
        THROW 50006, 'Transaction not found for this checkout session.', 1;

    -- Idempotency: transaction already completed
    IF @TxnStatus = 'COMPLETED'
    BEGIN
        SELECT 'ALREADY_COMPLETED' AS result; RETURN;
    END;

    DECLARE @FinalAmount DECIMAL(18,4) = COALESCE(@PaidAmount, @TxnAmount);

    BEGIN TRANSACTION;
    BEGIN TRY
        DECLARE @NewBalance DECIMAL(18,4);

        UPDATE dbo.Accounts WITH (UPDLOCK, ROWLOCK)
        SET balance    = balance + @FinalAmount,
            updated_at = SYSUTCDATETIME()
        WHERE account_id = @AccountId;

        SELECT @NewBalance = balance FROM dbo.Accounts WHERE account_id = @AccountId;

        UPDATE dbo.Transactions
        SET status       = 'COMPLETED',
            completed_at = SYSUTCDATETIME(),
            amount       = @FinalAmount
        WHERE transaction_id = @TransactionId;

        INSERT INTO dbo.LedgerEntries (transaction_id, account_id, entry_type, amount, running_balance)
        VALUES (@TransactionId, @AccountId, 'CREDIT', @FinalAmount, @NewBalance);

        INSERT INTO dbo.WebhookEvents (provider, external_event_id, event_type, payload_json)
        VALUES ('PAYMONGO', @ExternalEventId, 'checkout_session.payment.paid', @PayloadJson);

        INSERT INTO dbo.AuditLogs (action, entity_name, entity_id, metadata_json)
        VALUES ('DEPOSIT_COMPLETED', 'Transactions', CAST(@TransactionId AS NVARCHAR(100)),
                N'{"checkout_session_id":"' + @CheckoutSessionId + N'","amount":' + CAST(@FinalAmount AS NVARCHAR) + N'}');

        COMMIT TRANSACTION;
    END TRY
    BEGIN CATCH
        ROLLBACK TRANSACTION;
        THROW;
    END CATCH;

    SELECT 'OK' AS result, @NewBalance AS new_balance, @TransactionId AS transaction_id;
END;
GO

-- ── sp_ExecuteP2PTransfer ─────────────────────────────────────
CREATE OR ALTER PROCEDURE dbo.sp_ExecuteP2PTransfer
    @SenderUserId          UNIQUEIDENTIFIER,
    @ReceiverAccountNumber VARCHAR(12),
    @Amount                DECIMAL(18,4),
    @ReferenceNumber       VARCHAR(32),
    @Description           NVARCHAR(255) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    IF @Amount <= 0
        THROW 50000, 'Amount must be greater than zero.', 1;

    -- Validate sender
    DECLARE @SenderAccountId UNIQUEIDENTIFIER;
    DECLARE @SenderKycStatus VARCHAR(20);

    SELECT
        @SenderAccountId = a.account_id,
        @SenderKycStatus = u.kyc_status
    FROM dbo.Accounts a
    JOIN dbo.Users    u ON u.user_id = a.user_id
    WHERE a.user_id = @SenderUserId AND a.status = 'ACTIVE';

    IF @SenderAccountId IS NULL
        THROW 50005, 'No active account found for sender.', 1;

    IF @SenderKycStatus <> 'VERIFIED'
        THROW 50001, 'KYC verification required to perform transfers.', 1;

    -- Validate receiver
    DECLARE @ReceiverAccountId UNIQUEIDENTIFIER;

    SELECT @ReceiverAccountId = account_id
    FROM dbo.Accounts
    WHERE account_number = @ReceiverAccountNumber AND status = 'ACTIVE';

    IF @ReceiverAccountId IS NULL
        THROW 50002, 'Receiver account not found or inactive.', 1;

    IF @ReceiverAccountId = @SenderAccountId
        THROW 50003, 'Cannot transfer to your own account.', 1;

    -- Deterministic lock ordering to prevent deadlocks
    DECLARE @FirstAccountId  UNIQUEIDENTIFIER;
    DECLARE @SecondAccountId UNIQUEIDENTIFIER;

    IF @SenderAccountId < @ReceiverAccountId
    BEGIN
        SET @FirstAccountId  = @SenderAccountId;
        SET @SecondAccountId = @ReceiverAccountId;
    END
    ELSE
    BEGIN
        SET @FirstAccountId  = @ReceiverAccountId;
        SET @SecondAccountId = @SenderAccountId;
    END;

    BEGIN TRANSACTION;
    BEGIN TRY
        -- Acquire locks in deterministic order
        DECLARE @Lock1Balance DECIMAL(18,4), @Lock2Balance DECIMAL(18,4);
        SELECT @Lock1Balance = balance FROM dbo.Accounts WITH (UPDLOCK, ROWLOCK) WHERE account_id = @FirstAccountId;
        SELECT @Lock2Balance = balance FROM dbo.Accounts WITH (UPDLOCK, ROWLOCK) WHERE account_id = @SecondAccountId;

        -- Re-read sender balance after lock
        DECLARE @SenderBalance DECIMAL(18,4);
        SELECT @SenderBalance = balance FROM dbo.Accounts WHERE account_id = @SenderAccountId;

        IF @SenderBalance < @Amount
            THROW 50004, 'Insufficient funds.', 1;

        -- Update balances
        UPDATE dbo.Accounts
        SET balance = balance - @Amount, updated_at = SYSUTCDATETIME()
        WHERE account_id = @SenderAccountId;

        UPDATE dbo.Accounts
        SET balance = balance + @Amount, updated_at = SYSUTCDATETIME()
        WHERE account_id = @ReceiverAccountId;

        DECLARE @SenderNewBalance   DECIMAL(18,4);
        DECLARE @ReceiverNewBalance DECIMAL(18,4);
        SELECT @SenderNewBalance   = balance FROM dbo.Accounts WHERE account_id = @SenderAccountId;
        SELECT @ReceiverNewBalance = balance FROM dbo.Accounts WHERE account_id = @ReceiverAccountId;

        -- Insert transaction
        DECLARE @TransactionId UNIQUEIDENTIFIER = NEWID();
        INSERT INTO dbo.Transactions
            (transaction_id, reference_number, sender_account_id, receiver_account_id,
             transaction_type, amount, status, description, completed_at)
        VALUES
            (@TransactionId, @ReferenceNumber, @SenderAccountId, @ReceiverAccountId,
             'P2P_TRANSFER', @Amount, 'COMPLETED', @Description, SYSUTCDATETIME());

        -- Double-entry ledger
        INSERT INTO dbo.LedgerEntries (transaction_id, account_id, entry_type, amount, running_balance)
        VALUES
            (@TransactionId, @SenderAccountId,   'DEBIT',  @Amount, @SenderNewBalance),
            (@TransactionId, @ReceiverAccountId, 'CREDIT', @Amount, @ReceiverNewBalance);

        INSERT INTO dbo.AuditLogs (user_id, action, entity_name, entity_id, metadata_json)
        VALUES (@SenderUserId, 'P2P_TRANSFER', 'Transactions', CAST(@TransactionId AS NVARCHAR(100)),
                N'{"amount":' + CAST(@Amount AS NVARCHAR) + N',"receiver":"' + @ReceiverAccountNumber + N'"}');

        COMMIT TRANSACTION;

        SELECT
            @TransactionId      AS transaction_id,
            @ReferenceNumber    AS reference_number,
            @Amount             AS amount,
            @SenderNewBalance   AS sender_new_balance,
            @ReceiverAccountId  AS receiver_account_id,
            SYSUTCDATETIME()    AS completed_at;
    END TRY
    BEGIN CATCH
        ROLLBACK TRANSACTION;
        THROW;
    END CATCH;
END;
GO
