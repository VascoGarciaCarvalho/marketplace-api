import { Router } from 'express';
import {
  getOrders,
  getOrder,
  createOrder,
  updateOrderStatus,
} from '../controllers/order.controller.js';
import { authenticate, requireRole } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { createOrderSchema, updateOrderStatusSchema } from '../schemas/order.schema.js';

const router = Router();

/**
 * @swagger
 * /orders:
 *   get:
 *     summary: Get my orders (scoped by role)
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of orders
 *       401:
 *         description: Unauthorized
 */
router.get('/', authenticate, getOrders);

/**
 * @swagger
 * /orders/{id}:
 *   get:
 *     summary: Get a single order
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Order details
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 *       404:
 *         description: Not found
 */
router.get('/:id', authenticate, getOrder);

/**
 * @swagger
 * /orders:
 *   post:
 *     summary: Purchase a listing (BUYER only)
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [listingId]
 *             properties:
 *               listingId:
 *                 type: string
 *     responses:
 *       201:
 *         description: Order created
 *       400:
 *         description: Listing unavailable or self-purchase
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Listing not found
 *       409:
 *         description: Listing already purchased (duplicate order)
 */
router.post('/', authenticate, requireRole('BUYER'), validate(createOrderSchema), createOrder);

/**
 * @swagger
 * /orders/{id}/status:
 *   put:
 *     summary: Advance order status
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [status]
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [PENDING, CONFIRMED, SHIPPED, DELIVERED, CANCELLED]
 *     responses:
 *       200:
 *         description: Updated order
 *       400:
 *         description: Invalid status transition
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 *       404:
 *         description: Not found
 */
router.put('/:id/status', authenticate, validate(updateOrderStatusSchema), updateOrderStatus);

export default router;
