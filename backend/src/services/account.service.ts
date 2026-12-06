import { getPool, sql } from '../config/database';
import { Account, Transaction, PaginatedResult } from '../types/domain.types';
import { maskAccountNumber } from '../utils/mask.util';

export async function getMyAccount(userId: string): Promise<Account> {
  const pool = await getPool();
  const result = await pool.request()
    .input('user_id', sql.UniqueIdentifier, userId)
    .query<Account>(
      `SELECT account_id, user_id, account_number, account_type,
              currency, CAST(balance AS NVARCHAR(30)) AS balance,
              status, created_at, updated_at
       FROM dbo.Accounts
       WHERE user_id = @user_id AND status = 'ACTIVE'`,
    );
  const row = result.recordset[0];
  if (!row) throw Object.assign(new Error('Account not found'), { statusCode: 404 });
  return row;
}

export async function lookupAccountByNumber(
  accountNumber: string,
): Promise<{ account_id: string; account_number: string; full_name: string }> {
  const pool = await getPool();
  const result = await pool.request()
    .input('account_number', sql.VarChar(12), accountNumber)
    .query<{ account_id: string; account_number: string; full_name: string }>(
      `SELECT a.account_id, a.account_number, u.full_name
       FROM dbo.Accounts a
       JOIN dbo.Users    u ON u.user_id = a.user_id
       WHERE a.account_number = @account_number AND a.status = 'ACTIVE'`,
    );
  const row = result.recordset[0];
  if (!row) throw Object.assign(new Error('Account not found'), { statusCode: 404 });
  return { ...row, account_number: maskAccountNumber(row.account_number) };
}

export async function getAccountTransactions(
  accountId: string,
  page:       number,
  limit:      number,
  typeFilter: string | undefined,
): Promise<PaginatedResult<Transaction>> {
  const pool   = await getPool();
  const offset = (page - 1) * limit;

  const typeClause = typeFilter ? `AND t.transaction_type = @txn_type` : '';

  const req = pool.request()
    .input('account_id', sql.UniqueIdentifier, accountId)
    .input('limit',      sql.Int, limit)
    .input('offset',     sql.Int, offset);

  if (typeFilter) req.input('txn_type', sql.VarChar(30), typeFilter);

  const result = await req.query<Transaction & { total_count: number }>(
    `SELECT
       t.transaction_id, t.reference_number, t.sender_account_id, t.receiver_account_id,
       t.transaction_type, CAST(t.amount AS NVARCHAR(30)) AS amount,
       CAST(t.fee AS NVARCHAR(30)) AS fee,
       t.status, t.external_gateway_id, t.description, t.created_at, t.completed_at,
       sa.account_number AS sender_account_number, su.full_name AS sender_name,
       ra.account_number AS receiver_account_number, ru.full_name AS receiver_name,
       COUNT(*) OVER() AS total_count
     FROM dbo.Transactions t
     LEFT JOIN dbo.Accounts sa ON sa.account_id = t.sender_account_id
     LEFT JOIN dbo.Users    su ON su.user_id    = sa.user_id
     LEFT JOIN dbo.Accounts ra ON ra.account_id = t.receiver_account_id
     LEFT JOIN dbo.Users    ru ON ru.user_id    = ra.user_id
     WHERE (t.sender_account_id = @account_id OR t.receiver_account_id = @account_id)
     ${typeClause}
     ORDER BY t.created_at DESC
     OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY`,
  );

  const total = result.recordset[0]?.total_count ?? 0;
  return { data: result.recordset, page, limit, total_count: total };
}
