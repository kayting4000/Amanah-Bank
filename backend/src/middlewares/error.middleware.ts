import { Request, Response, NextFunction } from 'express';

interface AppError extends Error {
  statusCode?: number;
  number?:     number; // mssql error number
}

export function errorHandler(err: AppError, _req: Request, res: Response, _next: NextFunction): void {
  console.error('[Error]', err.message, err.stack);

  // Explicit statusCode set by services
  if (err.statusCode) {
    res.status(err.statusCode).json({ error: err.message });
    return;
  }

  // mssql unique constraint violations
  if (err.number === 2627 || err.number === 2601) {
    res.status(409).json({ error: 'Duplicate record — this request was already processed.' });
    return;
  }

  // Zod parse errors that bubble up
  if (err.name === 'ZodError') {
    res.status(422).json({ error: 'Validation failed', details: err.message });
    return;
  }

  res.status(500).json({ error: 'Internal server error' });
}
