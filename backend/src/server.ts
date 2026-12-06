import express, { Request, Response, NextFunction } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import swaggerUi from 'swagger-ui-express';
import dotenv from 'dotenv';
import { swaggerSpec } from './config/swagger';
import { env } from './config/env';
import { healthCheck } from './config/database';
import { errorHandler } from './middlewares/error.middleware';
import authRoutes from './routes/auth.routes';
import kycRoutes from './routes/kyc.routes';
import transactionRoutes from './routes/transaction.routes';
import accountRoutes from './routes/account.routes';
import complianceRoutes from './routes/compliance.routes';
import { startRetentionJobs } from './services/retention.service';

// Initialize environment
dotenv.config();

const app = express();
const PORT = parseInt(env.PORT, 10);

// ── Security headers (Item 8: CSP, Item 5: script gating) ────
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc:     ["'self'"],
      scriptSrc:      ["'self'"],
      styleSrc:       ["'self'", "'unsafe-inline'"],
      imgSrc:         ["'self'", 'data:'],
      connectSrc:     ["'self'", 'https://api.paymongo.com', 'https://verification.didit.me'],
      frameSrc:       ["'none'"],
      objectSrc:      ["'none'"],
      upgradeInsecureRequests: [],
    },
  },
  crossOriginEmbedderPolicy: false, // Allow PayMongo/Didit WebViews
}));

// ── CORS — restrict to known frontend origins ─────────────────
const allowedOrigins = [
  env.FRONTEND_URL,
  'http://localhost:8081',
  'http://localhost:19006',
];
app.use(cors({
  origin: (origin, cb) => {
    if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
    cb(new Error(`CORS: origin ${origin} not allowed`));
  },
  credentials: true,
}));

app.use(compression());
app.use(express.json());

// Raw body middleware for webhook routes (must come BEFORE express.json for those routes)
// We'll apply it selectively via route-level middleware instead

// Health check
app.get('/health', async (_req: Request, res: Response) => {
  const dbOk = await healthCheck();
  res.json({ status: 'ok', database: dbOk ? 'connected' : 'disconnected' });
});

// Swagger UI
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// API v1 routes
app.use('/api/v1/auth',        authRoutes);
app.use('/api/v1/kyc',         kycRoutes);
app.use('/api/v1/transactions', transactionRoutes);
app.use('/api/v1/accounts',    accountRoutes);
// Compliance routes (Items 1–6, 18, 20)
app.use('/api/v1/legal',       complianceRoutes);

// 404 handler
app.use((_req: Request, res: Response) => {
  res.status(404).json({ error: 'Not found' });
});

// Error handler (must be last)
app.use(errorHandler);

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/health`);
  console.log(`Swagger UI: http://localhost:${PORT}/api-docs`);
  // Item 7: start data retention TTL jobs
  startRetentionJobs();
});

export default app;