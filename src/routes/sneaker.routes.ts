import { Router } from 'express';
import {
  listSneakers,
  getSneaker,
  createSneaker,
  updateSneaker,
  deleteSneaker,
} from '../controllers/sneaker.controller.js';
import { authenticate, requireRole } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { createSneakerSchema, updateSneakerSchema } from '../schemas/sneaker.schema.js';

const router = Router();

/**
 * @swagger
 * /sneakers:
 *   get:
 *     summary: List all sneakers
 *     tags: [Sneakers]
 *     parameters:
 *       - in: query
 *         name: brand
 *         schema:
 *           type: string
 *       - in: query
 *         name: model
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: List of sneakers
 */
router.get('/', listSneakers);

/**
 * @swagger
 * /sneakers/{id}:
 *   get:
 *     summary: Get a sneaker by ID
 *     tags: [Sneakers]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Sneaker details
 *       404:
 *         description: Not found
 */
router.get('/:id', getSneaker);

/**
 * @swagger
 * /sneakers:
 *   post:
 *     summary: Create a new sneaker (ADMIN only)
 *     tags: [Sneakers]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [brand, model, colorway, sku]
 *             properties:
 *               brand:
 *                 type: string
 *               model:
 *                 type: string
 *               colorway:
 *                 type: string
 *               sku:
 *                 type: string
 *               imageUrl:
 *                 type: string
 *                 format: uri
 *     responses:
 *       201:
 *         description: Sneaker created
 *       403:
 *         description: Forbidden
 */
router.post('/', authenticate, requireRole('ADMIN'), validate(createSneakerSchema), createSneaker);

/**
 * @swagger
 * /sneakers/{id}:
 *   put:
 *     summary: Update a sneaker (ADMIN only)
 *     tags: [Sneakers]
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
 *             properties:
 *               brand:
 *                 type: string
 *               model:
 *                 type: string
 *               colorway:
 *                 type: string
 *               sku:
 *                 type: string
 *               imageUrl:
 *                 type: string
 *                 format: uri
 *     responses:
 *       200:
 *         description: Updated sneaker
 *       403:
 *         description: Forbidden
 *       404:
 *         description: Not found
 */
router.put('/:id', authenticate, requireRole('ADMIN'), validate(updateSneakerSchema), updateSneaker);

/**
 * @swagger
 * /sneakers/{id}:
 *   delete:
 *     summary: Delete a sneaker (ADMIN only)
 *     tags: [Sneakers]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       204:
 *         description: Deleted
 *       403:
 *         description: Forbidden
 *       404:
 *         description: Not found
 */
router.delete('/:id', authenticate, requireRole('ADMIN'), deleteSneaker);

export default router;
