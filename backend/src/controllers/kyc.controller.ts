import { Request, Response, NextFunction } from 'express';
import { createVerificationSession, getKycStatus, handleDiditWebhook } from '../services/kyc.service';
import { verifyDiditWebhookSignature } from '../utils/crypto.util';
import { env } from '../config/env';
import { DidItWebhookPayload } from '../types/didit.types';

export async function createSessionHandler(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const result = await createVerificationSession(req.user!.sub);
    res.status(201).json(result);
  } catch (err) { next(err); }
}

export async function getStatusHandler(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const result = await getKycStatus(req.user!.sub);
    res.json(result);
  } catch (err) { next(err); }
}

export async function webhookHandler(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const rawBody  = req.body as Buffer;
    const sig      = req.headers['x-didit-signature'] as string | undefined;
    const ts       = req.headers['x-didit-timestamp'] as string | undefined;

    if (!verifyDiditWebhookSignature(rawBody, sig, ts, env.DIDIT_WEBHOOK_SECRET)) {
      res.status(401).json({ error: 'Invalid webhook signature' });
      return;
    }

    const payload = JSON.parse(rawBody.toString('utf8')) as DidItWebhookPayload;
    await handleDiditWebhook(payload);
    res.json({ received: true });
  } catch (err) { next(err); }
}
