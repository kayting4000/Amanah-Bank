import axios from 'axios';
import { v4 as uuidv4 } from 'uuid';
import { z } from 'zod';
import { executeProcedure, getPool, sql } from '../config/database';
import { env } from '../config/env';
import { PayMongoWebhookPayload } from '../types/paymongo.types';
import { Transaction } from '../types/domain.types';
import { isValidPhpAmount, phpStringToPayMongoCentavos } from '../utils/money.util';

// ── Zod schemas ───────────────────────────────────────────────
export const DepositSchema = z.object({
  amount:      z.string().refine(isValidPhpAmount, 'Invalid PHP amount (positive, up to 2 decimal places)'),
  description: z.string().max(255).optional(),
});

export const TransferSchema = z.object({
  receiver_account_number: z.string().length(12, 'Account number must be 12 digits'),
  amount:                  z.string().refine(isValidPhpAmount, 'Invalid PHP amount'),
  description:             z.string().max(255).optional(),
});

export type DepositInput  = z.infer<typeof DepositSchema>;
export type TransferInput = z.infer<typeof TransferSchema>;

// ── PayMongo deposit ──────────────────────────────────────────
export async function createPayMongoDeposit(
  userId:      string,
  accountId:   string,
  userEmail:   string,
  userName:    string,
  userPhone:   string,
  input:       DepositInput,
): Promise<{
  transactionId:     string;
  referenceNumber:   string;
  checkoutUrl:       string;
  checkoutSessionId: string;
  amount:            string;
}> {
  const amountCentavos  = phpStringToPayMongoCentavos(input.amount);
  const referenceNumber = uuidv4().replace(/-/g, '').slice(0, 32);
  const scheme          = env.APP_DEEP_LINK_SCHEME;

  const response = await axios.post<{ data: { id: string; attributes: { checkout_url: string } } }>(
    'https://api.paymongo.com/v1/checkout_sessions',
    {
      data: {
        attributes: {
          billing: { name: userName, email: userEmail, phone: userPhone },
          line_items: [{
            currency: 'PHP',
            amount:   amountCentavos,
            name:     input.description ?? 'Bank Deposit',
            quantity: 1,
          }],
          payment_method_types: ['gcash', 'paymaya', 'card', 'dob', 'qrph'],
          success_url: `${scheme}://deposit/success?ref=${referenceNumber}`,
          cancel_url:  `${scheme}://deposit/cancel?ref=${referenceNumber}`,
          description: input.description ?? 'Bank Deposit',
          metadata:    { user_id: userId, account_id: accountId, reference_number: referenceNumber },
        },
      },
    },
    {
      headers: {
        Authorization:  `Basic ${Buffer.from(`${env.PAYMONGO_SECRET_KEY}:`).toString('base64')}`,
        'Content-Type': 'application/json',
      },
    },
  );

  const checkoutSessionId = response.data.data.id;
  const checkoutUrl       = response.data.data.attributes.checkout_url;

  // Insert PENDING transaction
  type Row = { transaction_id: string; reference_number: string };
  const result = await executeProcedure<Row>('dbo.sp_InitiatePayMongoDeposit', (req) => {
    req.input('UserId',            sql.UniqueIdentifier, userId);
    req.input('Amount',            sql.Decimal(18, 4),   parseFloat(input.amount));
    req.input('ReferenceNumber',   sql.VarChar(32),      referenceNumber);
    req.input('CheckoutSessionId', sql.NVarChar(128),    checkoutSessionId);
    req.input('Description',       sql.NVarChar(255),    input.description ?? null);
  });

  const row = result.recordset[0];
  if (!row) throw new Error('Failed to create deposit transaction');

  return {
    transactionId:     row.transaction_id,
    referenceNumber:   row.reference_number,
    checkoutUrl,
    checkoutSessionId,
    amount:            input.amount,
  };
}

// ── PayMongo webhook handler ──────────────────────────────────
export async function handlePayMongoWebhook(
  rawBody:         Buffer,
  signatureHeader: string | undefined,
): Promise<void> {
  // Signature verification is done in the controller before calling this
  const payload = JSON.parse(rawBody.toString('utf8')) as PayMongoWebhookPayload;

  if (payload.data.type !== 'checkout_session.payment.paid') return;

  const eventId          = payload.data.id;
  const checkoutSession  = payload.data.attributes.data;
  const checkoutId       = checkoutSession.id;
  const paidAmountCents  = checkoutSession.attributes.payments?.[0]?.attributes?.amount
    ?? checkoutSession.attributes.amount;
  const paidAmount       = paidAmountCents / 100;

  type Row = { result: string; new_balance: number; transaction_id: string };
  await executeProcedure<Row>('dbo.sp_CompletePayMongoDeposit', (req) => {
    req.input('CheckoutSessionId', sql.NVarChar(128),    checkoutId);
    req.input('ExternalEventId',   sql.NVarChar(150),    eventId);
    req.input('PayloadJson',       sql.NVarChar(sql.MAX), rawBody.toString('utf8'));
    req.input('PaidAmount',        sql.Decimal(18, 4),   paidAmount);
  });
}

// ── P2P Transfer ──────────────────────────────────────────────
const SQL_ERROR_MAP: Record<number, { statusCode: number; message: string }> = {
  50001: { statusCode: 403, message: 'KYC verification required to perform transfers.' },
  50002: { statusCode: 404, message: 'Receiver account not found or inactive.' },
  50003: { statusCode: 400, message: 'Cannot transfer to your own account.' },
  50004: { statusCode: 400, message: 'Insufficient funds.' },
};

export async function executeTransfer(
  senderUserId: string,
  input:        TransferInput,
): Promise<{
  transaction_id:    string;
  reference_number:  string;
  amount:            string;
  sender_new_balance: string;
  completed_at:      Date;
}> {
  const referenceNumber = uuidv4().replace(/-/g, '').slice(0, 32);

  try {
    type Row = { transaction_id: string; reference_number: string; amount: number; sender_new_balance: number; completed_at: Date };
    const result = await executeProcedure<Row>('dbo.sp_ExecuteP2PTransfer', (req) => {
      req.input('SenderUserId',          sql.UniqueIdentifier, senderUserId);
      req.input('ReceiverAccountNumber', sql.VarChar(12),      input.receiver_account_number);
      req.input('Amount',                sql.Decimal(18, 4),   parseFloat(input.amount));
      req.input('ReferenceNumber',       sql.VarChar(32),      referenceNumber);
      req.input('Description',           sql.NVarChar(255),    input.description ?? null);
    });

    const row = result.recordset[0];
    if (!row) throw new Error('Transfer failed — no result returned');

    return {
      transaction_id:     row.transaction_id,
      reference_number:   row.reference_number,
      amount:             String(row.amount),
      sender_new_balance: String(row.sender_new_balance),
      completed_at:       row.completed_at,
    };
  } catch (err: unknown) {
    // Map SQL custom errors to HTTP status codes
    const sqlErr = err as { number?: number; message?: string };
    const mapped = sqlErr.number ? SQL_ERROR_MAP[sqlErr.number] : undefined;
    if (mapped) throw Object.assign(new Error(mapped.message), { statusCode: mapped.statusCode });
    throw err;
  }
}

// ── Get single transaction ────────────────────────────────────
export async function getTransactionById(
  transactionId: string,
  accountId:     string,
): Promise<Transaction> {
  const pool = await getPool();
  const result = await pool.request()
    .input('transaction_id', sql.UniqueIdentifier, transactionId)
    .input('account_id',     sql.UniqueIdentifier, accountId)
    .query<Transaction>(
      `SELECT t.transaction_id, t.reference_number, t.sender_account_id, t.receiver_account_id,
              t.transaction_type, CAST(t.amount AS NVARCHAR(30)) AS amount,
              CAST(t.fee AS NVARCHAR(30)) AS fee,
              t.status, t.external_gateway_id, t.description, t.created_at, t.completed_at,
              sa.account_number AS sender_account_number, su.full_name AS sender_name,
              ra.account_number AS receiver_account_number, ru.full_name AS receiver_name
       FROM dbo.Transactions t
       LEFT JOIN dbo.Accounts sa ON sa.account_id = t.sender_account_id
       LEFT JOIN dbo.Users    su ON su.user_id    = sa.user_id
       LEFT JOIN dbo.Accounts ra ON ra.account_id = t.receiver_account_id
       LEFT JOIN dbo.Users    ru ON ru.user_id    = ra.user_id
       WHERE t.transaction_id = @transaction_id
         AND (t.sender_account_id = @account_id OR t.receiver_account_id = @account_id)`,
    );
  const row = result.recordset[0];
  if (!row) throw Object.assign(new Error('Transaction not found'), { statusCode: 404 });
  return row;
}
