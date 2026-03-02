import { Request, Response } from 'express';
import * as authService from '../services/auth.service.js';

export async function register(req: Request, res: Response): Promise<void> {
  const user = await authService.register(req.body);
  res.status(201).json({ success: true, data: user });
}

export async function login(req: Request, res: Response): Promise<void> {
  const result = await authService.login(req.body);
  res.json({ success: true, data: result });
}
