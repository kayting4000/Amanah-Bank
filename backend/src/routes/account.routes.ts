import { Router } from 'express';
import { getMyAccountHandler, lookupAccountHandler, getTransactionsHandler } from '../controllers/account.controller';
import { authenticateJWT } from '../middlewares/auth.middleware';
import { apiLimiter } from '../middlewares/rateLimit.middleware';

const router = Router();
router.use(authenticateJWT, apiLimiter);

/**
 * @openapi
 * /accounts:
 *   get:
 *     tags: [Accounts]
 *     summary: Get own account details and balance
 */
router.get('/', getMyAccountHandler);

/**
 * @openapi
 * /accounts/transactions:
 *   get:
 *     tags: [Accounts]
 *     summary: Get paginated transaction history
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 20 }
 *       - in: query
 *         name: type
 *         schema: { type: string, enum: [DEPOSIT_PAYMONGO, P2P_TRANSFER, WITHDRAWAL] }
 */
router.get('/transactions', getTransactionsHandler);

/**
 * @openapi
 * /accounts/lookup/{accountNumber}:
 *   get:
 *     tags: [Accounts]
 *     summary: Look up an account by number (for transfer recipient)
 *     parameters:
 *       - in: path
 *         name: accountNumber
 *         required: true
 *         schema: { type: string }
 */
router.get('/lookup/:accountNumber', lookupAccountHandler);

export default router;
