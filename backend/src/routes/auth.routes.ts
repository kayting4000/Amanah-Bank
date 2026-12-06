import { Router } from 'express';
import { registerHandler, loginHandler, refreshHandler, meHandler } from '../controllers/auth.controller';
import { authenticateJWT } from '../middlewares/auth.middleware';
import { authLimiter } from '../middlewares/rateLimit.middleware';

const router = Router();

/**
 * @openapi
 * /auth/register:
 *   post:
 *     tags: [Auth]
 *     summary: Register a new user and open a bank account
 *     security: []
 */
router.post('/register', authLimiter, registerHandler);

/**
 * @openapi
 * /auth/login:
 *   post:
 *     tags: [Auth]
 *     summary: Login and receive JWT tokens
 *     security: []
 */
router.post('/login', authLimiter, loginHandler);

/**
 * @openapi
 * /auth/refresh:
 *   post:
 *     tags: [Auth]
 *     summary: Refresh access token
 *     security: []
 */
router.post('/refresh', authLimiter, refreshHandler);

/**
 * @openapi
 * /auth/me:
 *   get:
 *     tags: [Auth]
 *     summary: Get current user profile and account
 */
router.get('/me', authenticateJWT, meHandler);

export default router;
