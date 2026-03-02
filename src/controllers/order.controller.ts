import { Request, Response } from 'express';
import * as orderService from '../services/order.service.js';

export async function getOrders(req: Request, res: Response): Promise<void> {
  const orders = await orderService.getMyOrders(req.user!.id, req.user!.role);
  res.json({ success: true, data: orders });
}

export async function getOrder(req: Request, res: Response): Promise<void> {
  const order = await orderService.getOrderById(req.params['id'] as string, req.user!.id, req.user!.role);
  res.json({ success: true, data: order });
}

export async function createOrder(req: Request, res: Response): Promise<void> {
  const order = await orderService.createOrder(req.body, req.user!.id);
  res.status(201).json({ success: true, data: order });
}

export async function updateOrderStatus(req: Request, res: Response): Promise<void> {
  const order = await orderService.updateOrderStatus(
    req.params['id'] as string,
    req.body.status,
    req.user!.id,
    req.user!.role,
  );
  res.json({ success: true, data: order });
}
