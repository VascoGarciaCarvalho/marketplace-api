import { Request, Response } from 'express';
import * as userService from '../services/user.service.js';

export async function getUser(req: Request, res: Response): Promise<void> {
  const user = await userService.getUserById(req.params['id'] as string);
  res.json({ success: true, data: user });
}

export async function updateUser(req: Request, res: Response): Promise<void> {
  const user = await userService.updateUser(req.params['id'] as string, req.body, req.user!.id);
  res.json({ success: true, data: user });
}
