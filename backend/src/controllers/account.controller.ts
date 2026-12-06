import { Request, Response, NextFunction } from 'express';
import { getMyAccount, lookupAccountByNumber, getAccountTransactions } from '../services/account.service';

export async function getMyAccountHandler(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const account = await getMyAccount(req.user!.sub);
    res.json(account);
  } catch (err) { next(err); }
}

export async function lookupAccountHandler(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const accountNumber = req.params['accountNumber'] ?? '';
    const result = await lookupAccountByNumber(accountNumber);
    res.json(result);
  } catch (err) { next(err); }
}

export async function getTransactionsHandler(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const page       = Math.max(1, parseInt(String(req.query['page']  ?? '1'),  10));
    const limit      = Math.min(100, Math.max(1, parseInt(String(req.query['limit'] ?? '20'), 10)));
    const typeFilter = typeof req.query['type'] === 'string' ? req.query['type'] : undefined;
    const result = await getAccountTransactions(req.user!.account_id, page, limit, typeFilter);
    res.json(result);
  } catch (err) { next(err); }
}
