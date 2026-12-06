import { Request, Response, NextFunction } from 'express';
import {
  createPayMongoDeposit, handlePayMongoWebhook, executeTransfer,
  DepositSchema, TransferSchema,
} from '../services/transaction.service';
import { verifyPayMongoWebhookSignature } from '../utils/crypto.util';
import { env } from '../config/env';

export async function depositHandler(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const input  = DepositSchema.parse(req.body);
    const user   = req.user!;
    // Fetch phone from DB via getMe — we need it for PayMongo billing
    // For simplicity we pass what we have from the token; full name and email are in token
    const result = await createPayMongoDeposit(
      user.sub,
      user.account_id,
      user.email,
      'Account Holder', // full_name not in JWT — fetched fresh in service if needed
      '',               // phone — optional for PayMongo billing
      input,
    );
    res.status(201).json(result);
  } catch (err) { next(err); }
}

export async function paymongoWebhookHandler(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const rawBody = req.body as Buffer;
    const sig     = req.headers['paymongo-signature'] as string | undefined;
    const isLive  = env.PAYMONGO_IS_LIVE === 'true';

    if (!verifyPayMongoWebhookSignature(rawBody, sig, env.PAYMONGO_WEBHOOK_SECRET, isLive)) {
      res.status(401).json({ error: 'Invalid webhook signature' });
      return;
    }

    await handlePayMongoWebhook(rawBody, sig);
    res.json({ received: true });
  } catch (err) { next(err); }
}

export async function transferHandler(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const input  = TransferSchema.parse(req.body);
    const result = await executeTransfer(req.user!.sub, input);
    res.status(201).json(result);
  } catch (err) { next(err); }
}
