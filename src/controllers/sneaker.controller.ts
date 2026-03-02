import { Request, Response } from 'express';
import * as sneakerService from '../services/sneaker.service.js';

export async function listSneakers(req: Request, res: Response): Promise<void> {
  const brand = req.query['brand'] as string | undefined;
  const model = req.query['model'] as string | undefined;
  const sneakers = await sneakerService.listSneakers(brand, model);
  res.json({ success: true, data: sneakers });
}

export async function getSneaker(req: Request, res: Response): Promise<void> {
  const sneaker = await sneakerService.getSneakerById(req.params['id'] as string);
  res.json({ success: true, data: sneaker });
}

export async function createSneaker(req: Request, res: Response): Promise<void> {
  const sneaker = await sneakerService.createSneaker(req.body);
  res.status(201).json({ success: true, data: sneaker });
}

export async function updateSneaker(req: Request, res: Response): Promise<void> {
  const sneaker = await sneakerService.updateSneaker(req.params['id'] as string, req.body);
  res.json({ success: true, data: sneaker });
}

export async function deleteSneaker(req: Request, res: Response): Promise<void> {
  await sneakerService.deleteSneaker(req.params['id'] as string);
  res.status(204).send();
}
