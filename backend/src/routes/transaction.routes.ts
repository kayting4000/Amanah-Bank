import { Router } from 'express';
import { depositHandler, paymongoWebhookHandler, transferHandler } from '../controllers/transaction.controller';
import { authenticateJWT } from '../middlewares/auth.middleware';
import { requireVerifiedKYC } from '../middlewares/auth.middleware';
import { transactionLimiter } from '../middlewares/rateLimit.middleware';

const router = Router();

/**
 * @openapi
 * /transactions/webhook/paymongo:
 *   post:
 *     tags: [Transactions]
 *     summary: PayMongo webhook receiver (raw body, no auth)
 *     security: []
 */
// NOTE: raw body middleware applied in app.ts BEFORE express.json()
router.post('/webhook/paymongo', paymongoWebhookHandler);

/**
 * @openapi
 * /transactions/deposit/paymongo:
 *   post:
 *     tags: [Transactions]
 *     summary: Initiate a PayMongo checkout deposit
 */
router.post('/deposit/paymongo', authenticateJWT, requireVerifiedKYC, transactionLimiter, depositHandler);

/**
 * @openapi
 * /transactions/transfer:
 *   post:
 *     tags: [Transactions]
 *     summary: Execute a P2P transfer
 */
router.post('/transfer', authenticateJWT, requireVerifiedKYC, transactionLimiter, transferHandler);

export default router;
