import { Request, Response, NextFunction } from 'express';
import {
  register, login, refreshTokens, getMe,
  RegisterSchema, LoginSchema, RefreshSchema,
} from '../services/auth.service';

export async function registerHandler(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const input  = RegisterSchema.parse(req.body);
    const result = await register(input);
    res.status(201).json(result);
  } catch (err) { next(err); }
}

export async function loginHandler(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const input  = LoginSchema.parse(req.body);
    const result = await login(input);
    res.json(result);
  } catch (err) { next(err); }
}

export async function refreshHandler(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { refresh_token } = RefreshSchema.parse(req.body);
    const result = await refreshTokens(refresh_token);
    res.json(result);
  } catch (err) { next(err); }
}

export async function meHandler(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const result = await getMe(req.user!.sub);
    res.json(result);
  } catch (err) { next(err); }
}
