import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import {
  logConsent, ConsentLogSchema,
  generateUnsubscribeToken, processUnsubscribe,
  submitDeletionRequest, executeAccountDeletion, DeletionRequestSchema,
} from '../services/compliance.service';
import { getPool, sql } from '../config/database';

const POLICY_VERSION = '1.0';

// ── Static legal content (Items 1–4) ─────────────────────────
export function privacyPolicyHandler(_req: Request, res: Response): void {
  res.json({
    title:          'Privacy Policy',
    version:        POLICY_VERSION,
    last_updated:   '2025-01-01',
    jurisdiction:   'Republic of the Philippines',
    legal_basis:    ['RA 10173 (Data Privacy Act of 2012)', 'NPC Circular 2023-04', 'NPC Circular 2023-06'],
    pic: {
      name:    '[OWNER_INPUT_REQUIRED: Registered Business Name]',
      address: '[OWNER_INPUT_REQUIRED: Street, City, Province, ZIP, Philippines]',
      email:   '[OWNER_INPUT_REQUIRED: privacy@yourdomain.com]',
    },
    dpo: {
      name:  '[OWNER_INPUT_REQUIRED: DPO Full Name]',
      email: '[OWNER_INPUT_REQUIRED: dpo@yourdomain.com]',
    },
    data_collected: {
      personal_information: [
        'Full name', 'Email address', 'Mobile phone number', 'Date of birth (age verification only)',
      ],
      sensitive_personal_information: [
        'Government-issued ID (collected by Didit KYC — not stored on our servers)',
        'Biometric data (facial scan — processed by Didit, not stored by us)',
      ],
    },
    lawful_bases: {
      contract:           'Account creation, fund transfers, deposits',
      legal_obligation:   'AML/BSP reporting, BIR tax records',
      consent:            'Marketing communications (opt-in only)',
      legitimate_interest: 'Fraud prevention, security monitoring',
    },
    retention_periods: {
      active_account_data:    'Duration of account + 10 years (BIR requirement)',
      transaction_records:    '10 years from transaction date (BIR RR 17-2013)',
      kyc_documents:          'Retained by Didit per their policy; session IDs held 5 years',
      inactive_unverified:    '90 days from registration if KYC not completed',
      marketing_consent_logs: '5 years',
      application_logs:       '90 days rolling',
    },
    third_party_processors: [
      { name: 'Didit', purpose: 'KYC identity verification', region: 'EU/Global', dpa_required: true },
      { name: 'PayMongo', purpose: 'Payment processing', region: 'Philippines', dpa_required: true },
      { name: 'Microsoft Azure', purpose: 'Cloud hosting & database', region: 'Southeast Asia', dpa_required: true },
    ],
    cross_border_transfers: 'KYC data is processed by Didit (EU-based). Transfer is covered by standard contractual clauses.',
    automated_decisions:    'None. KYC approval/rejection is performed by Didit\'s automated system with human review available.',
    data_subject_rights: [
      'Right to be informed (this policy)',
      'Right to object to processing',
      'Right to access your personal data',
      'Right to rectification',
      'Right to erasure or blocking',
      'Right to damages',
      'Right to data portability',
      'Right to lodge a complaint with the National Privacy Commission (complaints@privacy.gov.ph)',
    ],
    npc_complaint_url: 'https://www.privacy.gov.ph/complaints-and-investigations/',
    contact:           '[OWNER_INPUT_REQUIRED: privacy@yourdomain.com]',
  });
}

export function termsHandler(_req: Request, res: Response): void {
  res.json({
    title:        'Terms of Service',
    version:      POLICY_VERSION,
    last_updated: '2025-01-01',
    governing_law: 'Republic of the Philippines',
    venue:         '[OWNER_INPUT_REQUIRED: City/Province], Philippines',
    eligibility: {
      minimum_age:  18,
      requirements: ['Must be a Filipino citizen or resident', 'Must complete KYC verification for financial transactions'],
    },
    scope_of_service: 'ITE 152 Bank provides digital banking services including savings/checking accounts, P2P transfers, and PayMongo-powered cash deposits.',
    pricing: {
      currency:          'Philippine Peso (PHP / ₱)',
      transfer_fee:      '₱0.00 (free P2P transfers)',
      deposit_fee:       'Subject to PayMongo payment method fees (displayed before payment)',
      vat:               'VAT-inclusive where applicable',
    },
    intellectual_property: 'All content, trademarks, and software are owned by [OWNER_INPUT_REQUIRED: Business Name]. Unauthorized reproduction is prohibited under RA 8293.',
    prohibited_conduct: [
      'Money laundering or financing of terrorism',
      'Unauthorized access or hacking',
      'Creating accounts for third parties without authorization',
      'Providing false KYC information',
    ],
    limitation_of_liability: 'Nothing in these Terms waives your non-waivable rights under RA 7394 (Consumer Act) or RA 11967 (Internet Transactions Act).',
    termination: 'We may suspend accounts for violations. You may close your account at any time via Account Settings.',
    dispute_resolution: 'Disputes shall be resolved by the courts of [OWNER_INPUT_REQUIRED: City/Province], Philippines.',
    consumer_rights_url: 'https://www.dti.gov.ph/konsumer/',
    contact: '[OWNER_INPUT_REQUIRED: support@yourdomain.com]',
  });
}

export function refundPolicyHandler(_req: Request, res: Response): void {
  res.json({
    title:        'Refund Policy',
    version:      POLICY_VERSION,
    last_updated: '2025-01-01',
    legal_basis:  ['RA 7394 (Consumer Act of the Philippines)', 'RA 11967 Sec. 20'],
    no_blanket_no_return: 'We do not enforce a "No Return, No Exchange" policy for defective or misdescribed services, in compliance with RA 7394.',
    digital_banking_refunds: {
      unauthorized_transactions: {
        eligibility:    'Transactions you did not authorize',
        filing_window:  'Within 15 calendar days of the transaction date',
        process:        'Contact support with transaction reference number and description',
        resolution:     'Investigation within 10 business days; refund within 5 business days of resolution',
      },
      failed_deposits: {
        eligibility:    'PayMongo checkout completed but balance not credited after 24 hours',
        filing_window:  'Within 7 calendar days',
        process:        'Submit reference number via support',
        resolution:     'Credited within 3 business days',
      },
      erroneous_transfers: {
        note:           'P2P transfers are irreversible once completed. Contact support immediately for assistance in recovering funds from the recipient.',
      },
    },
    refund_channels: {
      gcash_maya:  '5–14 business days',
      credit_card: '7–14 business days (subject to issuing bank)',
      debit_card:  '5–10 business days',
    },
    how_to_file: 'Email [OWNER_INPUT_REQUIRED: support@yourdomain.com] with subject "Refund Request — [Reference Number]"',
    contact:     '[OWNER_INPUT_REQUIRED: support@yourdomain.com]',
  });
}

export function cookiePolicyHandler(_req: Request, res: Response): void {
  res.json({
    title:        'Cookie & Storage Policy',
    version:      POLICY_VERSION,
    last_updated: '2025-01-01',
    legal_basis:  'RA 10173 & NPC Circular 2023-04',
    note:         'This is a mobile application (Expo React Native). Traditional browser cookies are not used. The following storage mechanisms are employed:',
    storage_inventory: [
      {
        key:      'ite152-auth-storage',
        provider: '1st party',
        category: 'Strictly Necessary',
        purpose:  'Stores encrypted authentication tokens (access_token, refresh_token) for session persistence',
        storage:  'expo-secure-store (iOS Keychain / Android Keystore)',
        expiry:   'Cleared on logout or token expiry (7 days)',
      },
      {
        key:      'user_preferences',
        provider: '1st party',
        category: 'Preferences',
        purpose:  'Stores UI preferences (theme, language)',
        storage:  'AsyncStorage',
        expiry:   'Until account deletion or manual clear',
      },
    ],
    third_party_sdks_with_storage: [
      {
        sdk:      'Didit KYC SDK',
        category: 'Strictly Necessary',
        purpose:  'KYC session state during verification flow',
        note:     'Only active during KYC session',
      },
      {
        sdk:      'PayMongo Checkout',
        category: 'Strictly Necessary',
        purpose:  'Payment session state in WebView',
        note:     'WebView session cleared after checkout',
      },
    ],
    no_analytics_or_marketing_trackers: true,
    how_to_revoke: 'Log out of the app to clear session tokens. Uninstall the app to clear all local storage.',
  });
}

// ── Consent Logging endpoint (Item 6) ─────────────────────────
export async function logConsentHandler(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const input = ConsentLogSchema.parse(req.body);
    const ip = (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() ?? req.socket.remoteAddress ?? 'unknown';
    await logConsent({
      userId:        req.user?.sub ?? null,
      subjectEmail:  req.user?.email ?? req.body.email ?? 'anonymous',
      purpose:       input.purpose,
      consentGiven:  input.consent_given,
      policyVersion: input.policy_version,
      sourceUrl:     input.source_url,
      ipAddress:     ip,
      userAgent:     req.headers['user-agent'],
    });
    res.status(201).json({ ok: true });
  } catch (err) { next(err); }
}

// ── Unsubscribe (Item 18) ─────────────────────────────────────
export async function unsubscribeHandler(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { token } = z.object({ token: z.string().min(10) }).parse(req.query);
    const { email } = await processUnsubscribe(token);
    res.json({ ok: true, message: `${email} has been unsubscribed from marketing communications.` });
  } catch (err) { next(err); }
}

// ── Data Deletion — web form (unauthenticated) (Item 20) ──────
export async function deletionRequestWebHandler(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { email, reason } = DeletionRequestSchema.parse(req.body);
    const ip = (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() ?? req.socket.remoteAddress ?? 'unknown';
    const requestId = await submitDeletionRequest({
      userId:    null,
      email,
      source:    'WEB_FORM',
      ipAddress: ip,
      notes:     reason,
    });
    res.status(201).json({
      ok:         true,
      request_id: requestId,
      message:    'Your deletion request has been received. We will process it within 30 days and send a confirmation to your email.',
    });
  } catch (err) { next(err); }
}

// ── Data Deletion — in-app (authenticated) (Item 20) ─────────
export async function deleteMyAccountHandler(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { password } = z.object({ password: z.string().min(1) }).parse(req.body);
    const userId = req.user!.sub;
    const ip = (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() ?? req.socket.remoteAddress ?? 'unknown';

    // Re-authenticate
    const pool = await getPool();
    const result = await pool.request()
      .input('user_id', sql.UniqueIdentifier, userId)
      .query<{ password_hash: string; email: string }>('SELECT password_hash, email FROM dbo.Users WHERE user_id = @user_id AND is_deleted = 0');

    const row = result.recordset[0];
    if (!row) throw Object.assign(new Error('User not found'), { statusCode: 404 });

    const valid = await bcrypt.compare(password, row.password_hash);
    if (!valid) throw Object.assign(new Error('Incorrect password'), { statusCode: 401 });

    const requestId = await submitDeletionRequest({
      userId:    userId,
      email:     row.email,
      source:    'IN_APP',
      ipAddress: ip,
    });

    await executeAccountDeletion(userId, requestId, ip);

    res.json({
      ok:      true,
      message: 'Your account and personal data have been anonymized. Financial records are retained as required by Philippine tax law (BIR). A confirmation has been logged.',
    });
  } catch (err) { next(err); }
}
