import 'dotenv/config';
import { z } from 'zod';

const schema = z.object({
  PORT:                       z.string().default('3000'),
  NODE_ENV:                   z.enum(['development', 'production', 'test']).default('development'),
  DB_SERVER:                  z.string().min(1),
  DB_PORT:                    z.string().default('1433'),
  DB_NAME:                    z.string().min(1),
  DB_USER:                    z.string().min(1),
  DB_PASSWORD:                z.string().min(1),
  DB_TRUST_SERVER_CERTIFICATE: z.string().default('false'),
  JWT_SECRET:                 z.string().min(32),
  JWT_EXPIRES_IN:             z.string().default('15m'),
  JWT_REFRESH_SECRET:         z.string().min(32),
  JWT_REFRESH_EXPIRES_IN:     z.string().default('7d'),
  PAYMONGO_SECRET_KEY:        z.string().min(1),
  PAYMONGO_WEBHOOK_SECRET:    z.string().min(1),
  PAYMONGO_IS_LIVE:           z.string().default('false'),
  DIDIT_API_KEY:              z.string().min(1),
  DIDIT_WORKFLOW_ID:          z.string().min(1),
  DIDIT_WEBHOOK_SECRET:       z.string().min(1),
  APP_URL:                    z.string().url(),
  APP_DEEP_LINK_SCHEME:       z.string().default('ite152bank'),
  FRONTEND_URL:               z.string().min(1),
});

const parsed = schema.safeParse(process.env);

if (!parsed.success) {
  console.error('❌ Invalid environment variables:');
  console.error(parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = parsed.data;
