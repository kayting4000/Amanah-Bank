import { Router } from 'express';
import { createSessionHandler, getStatusHandler, webhookHandler } from '../controllers/kyc.controller';
import { authenticateJWT } from '../middlewares/auth.middleware';
import { apiLimiter } from '../middlewares/rateLimit.middleware';

const router = Router();

/**
 * @openapi
 * /kyc/webhook:
 *   post:
 *     tags: [KYC]
 *     summary: Didit KYC webhook receiver (raw body, no auth)
 *     security: []
 */
// NOTE: raw body middleware is applied in app.ts BEFORE express.json()
router.post('/webhook', webhookHandler);

/**
 * @openapi
 * /kyc/session:
 *   post:
 *     tags: [KYC]
 *     summary: Create a Didit KYC verification session
 */
router.post('/session', authenticateJWT, apiLimiter, createSessionHandler);

/**
 * @openapi
 * /kyc/status:
 *   get:
 *     tags: [KYC]
 *     summary: Get current KYC status
 */
router.get('/status', authenticateJWT, apiLimiter, getStatusHandler);

export default router;
