import { Router } from 'express';
import {
  privacyPolicyHandler,
  termsHandler,
  refundPolicyHandler,
  cookiePolicyHandler,
  logConsentHandler,
  unsubscribeHandler,
  deletionRequestWebHandler,
  deleteMyAccountHandler,
} from '../controllers/compliance.controller';
import { authenticateJWT } from '../middlewares/auth.middleware';
import { apiLimiter } from '../middlewares/rateLimit.middleware';

const router = Router();

// ── Public legal pages (Items 1–4) ───────────────────────────
router.get('/privacy-policy', privacyPolicyHandler);
router.get('/terms',          termsHandler);
router.get('/refund-policy',  refundPolicyHandler);
router.get('/cookie-policy',  cookiePolicyHandler);

// ── Consent logging (Item 6) — optionally authenticated ──────
router.post('/consent', apiLimiter, logConsentHandler);

// ── Unsubscribe (Item 18) — no auth required ─────────────────
router.get('/unsubscribe', apiLimiter, unsubscribeHandler);

// ── Data deletion — web form, no auth (Item 20) ───────────────
router.post('/delete-account', apiLimiter, deletionRequestWebHandler);

// ── Data deletion — in-app, requires auth (Item 20) ──────────
router.delete('/my-account', authenticateJWT, apiLimiter, deleteMyAccountHandler);

export default router;
