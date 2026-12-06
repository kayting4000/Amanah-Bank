import rateLimit from 'express-rate-limit';

export const authLimiter = rateLimit({
  windowMs:        15 * 60 * 1000,
  max:             10,
  message:         { error: 'Too many auth attempts, please try again later.' },
  standardHeaders: true,
  legacyHeaders:   false,
});

export const transactionLimiter = rateLimit({
  windowMs:        60 * 1000,
  max:             30,
  message:         { error: 'Too many requests, please slow down.' },
  standardHeaders: true,
  legacyHeaders:   false,
});

export const apiLimiter = rateLimit({
  windowMs:        60 * 1000,
  max:             120,
  message:         { error: 'Rate limit exceeded.' },
  standardHeaders: true,
  legacyHeaders:   false,
});
