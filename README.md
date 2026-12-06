# ITE 152.1 Digital Banking System

## Overview

A complete digital banking system with T-SQL database layer, Node.js + TypeScript backend, and Expo React Native frontend. Supports user registration, KYC verification via Didit, PayMongo cash deposits, and P2P transfers.

## Phase 1: Database

### Setup Azure SQL Database

1. Create a new Azure SQL Database server
2. Add your client IP to the firewall rules
3. Create a database named `ite152bank`

### Execute Schema Scripts

Run the SQL scripts in order via sqlcmd or Azure Query Editor:

```bash
sqlcmd -S your-server.database.windows.net -U sqladmin -P YourStrong@Password1 -i database\01_schema.sql
sqlcmd -S your-server.database.windows.net -U sqladmin -P YourStrong@Password1 -i database\02_stored_procedures.sql
sqlcmd -S your-server.database.windows.net -U sqladmin -P YourStrong@Password1 -i database\03_triggers_and_views.sql
sqlcmd -S your-server.database.windows.net -U sqladmin -P YourStrong@Password1 -i database\04_seed.sql
sqlcmd -S your-server.database.windows.net -U sqladmin -P YourStrong@Password1 -i database\05_compliance_migrations.sql
sqlcmd -S your-server.database.windows.net -U sqladmin -P YourStrong@Password1 -i database\06_deletion_procedure.sql
```

### Verify Seed Data

```sql
SELECT email, kyc_status, full_name, balance FROM dbo.Users u JOIN dbo.Accounts a ON a.user_id = u.user_id;
-- Expected: juan@ite152.dev (VERIFIED, ₱5000) and maria@ite152.dev (UNVERIFIED, ₱0)
```

## Phase 2: Backend API

### API Keys & Webhook Configuration

#### Didit KYC
1. Register at https://verification.didit.me
2. Create a workflow ID for your application
3. Generate API key and webhook secret
4. Set webhook URL: POST https://your-tunnel.ngrok.io/api/v1/kyc/webhook

#### PayMongo Payments
1. Sign up at https://paymongo.com
2. Get Secret Key and Webhook Secret from Dashboard
3. Set webhook URL: POST https://your-tunnel.ngrok.io/api/v1/transactions/webhook/paymongo
4. Enable event: checkout_session.payment.paid

### Required Environment Variables (backend/.env.example)

```
DB_SERVER=your-server.database.windows.net
DB_PORT=1433
DB_NAME=ite152bank
DB_USER=sqladmin
DB_PASSWORD=YourStrong@Password1
DB_TRUST_SERVER_CERTIFICATE=false

JWT_SECRET=change_me_to_a_random_64_char_secret_before_deploying!!
JWT_EXPIRES_IN=15m
JWT_REFRESH_SECRET=change_me_to_another_random_64_char_secret_for_refresh!
JWT_REFRESH_EXPIRES_IN=7d

PAYMONGO_SECRET_KEY=sk_test_XXXXXXXXXXXXXXXXXXXXXXXXXXXX
PAYMONGO_WEBHOOK_SECRET=whsec_XXXXXXXXXXXXXXXXXXXXXXXXXXXX
PAYMONGO_IS_LIVE=false

DIDIT_API_KEY=your_didit_api_key_here
DIDIT_WORKFLOW_ID=your_didit_workflow_id_here
DIDIT_WEBHOOK_SECRET=your_didit_webhook_secret_here

APP_URL=http://localhost:3000
APP_DEEP_LINK_SCHEME=ite152bank
FRONTEND_URL=http://localhost:8081
```

### Local Tunneling During Testing

#### ngrok
```bash
ngrok http 3000
```

#### Cloudflare Tunnel
```bash
cloudflared tunnel --url http://localhost:3000
```

### Running the Backend

```bash
cd backend
npm install
npm run build    # npx tsc --noEmit
npm test         # jest --runInBand --forceExit --detectOpenHandles
npm start        # node dist/server.js
```