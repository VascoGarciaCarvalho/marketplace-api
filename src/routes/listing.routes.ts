import { Router } from 'express';
import {
  listListings,
  getListing,
  createListing,
  updateListing,
  deleteListing,
} from '../controllers/listing.controller.js';
import { authenticate, requireRole } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { createListingSchema, updateListingSchema } from '../schemas/listing.schema.js';

const router = Router();

/**
 * @swagger
 * /listings:
 *   get:
 *     summary: List active listings with optional filters
 *     tags: [Listings]
 *     parameters:
 *       - in: query
 *         name: brand
 *         schema:
 *           type: string
 *       - in: query
 *         name: condition
 *         schema:
 *           type: string
 *           enum: [NEW, LIKE_NEW, USED]
 *       - in: query
 *         name: size
 *         schema:
 *           type: number
 *       - in: query
 *         name: minPrice
 *         schema:
 *           type: number
 *       - in: query
 *         name: maxPrice
 *         schema:
 *           type: number
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: pageSize
 *         schema:
 *           type: integer
 *           default: 20
 *     responses:
 *       200:
 *         description: Paginated list of listings
 */
router.get('/', listListings);

/**
 * @swagger
 * /listings/{id}:
 *   get:
 *     summary: Get a listing by ID
 *     tags: [Listings]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Listing details
 *       404:
 *         description: Not found
 */
router.get('/:id', getListing);

/**
 * @swagger
 * /listings:
 *   post:
 *     summary: Create a listing (SELLER only)
 *     tags: [Listings]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [sneakerId, price, size, condition]
 *             properties:
 *               sneakerId:
 *                 type: string
 *               price:
 *                 type: number
 *               size:
 *                 type: number
 *               condition:
 *                 type: string
 *                 enum: [NEW, LIKE_NEW, USED]
 *               description:
 *                 type: string
 *     responses:
 *       201:
 *         description: Listing created
 *       403:
 *         description: Forbidden
 *       404:
 *         description: Sneaker not found
 */
router.post('/', authenticate, requireRole('SELLER', 'ADMIN'), validate(createListingSchema), createListing);

/**
 * @swagger
 * /listings/{id}:
 *   put:
 *     summary: Update a listing (owner only)
 *     tags: [Listings]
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
 *               price:
 *                 type: number
 *               size:
 *                 type: number
 *               condition:
 *                 type: string
 *                 enum: [NEW, LIKE_NEW, USED]
 *               description:
 *                 type: string
 *     responses:
 *       200:
 *         description: Updated listing
 *       403:
 *         description: Forbidden
 *       404:
 *         description: Not found
 */
router.put('/:id', authenticate, validate(updateListingSchema), updateListing);

/**
 * @swagger
 * /listings/{id}:
 *   delete:
 *     summary: Cancel a listing (owner or admin)
 *     tags: [Listings]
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
 *         description: Listing cancelled
 *       403:
 *         description: Forbidden
 *       404:
 *         description: Not found
 */
router.delete('/:id', authenticate, deleteListing);

export default router;
