import { Request, Response } from 'express';
import * as listingService from '../services/listing.service.js';

export async function listListings(req: Request, res: Response): Promise<void> {
  const brand = req.query['brand'] as string | undefined;
  const condition = req.query['condition'] as string | undefined;
  const size = req.query['size'] as string | undefined;
  const minPrice = req.query['minPrice'] as string | undefined;
  const maxPrice = req.query['maxPrice'] as string | undefined;
  const page = req.query['page'] as string | undefined;
  const pageSize = req.query['pageSize'] as string | undefined;

  const result = await listingService.listListings({
    brand,
    condition,
    size: size ? parseFloat(size) : undefined,
    minPrice: minPrice ? parseFloat(minPrice) : undefined,
    maxPrice: maxPrice ? parseFloat(maxPrice) : undefined,
    page: page ? parseInt(page) : undefined,
    pageSize: pageSize ? parseInt(pageSize) : undefined,
  });

  res.json({ success: true, ...result });
}

export async function getListing(req: Request, res: Response): Promise<void> {
  const listing = await listingService.getListingById(req.params['id'] as string);
  res.json({ success: true, data: listing });
}

export async function createListing(req: Request, res: Response): Promise<void> {
  const listing = await listingService.createListing(req.body, req.user!.id);
  res.status(201).json({ success: true, data: listing });
}

export async function updateListing(req: Request, res: Response): Promise<void> {
  const listing = await listingService.updateListing(req.params['id'] as string, req.body, req.user!.id);
  res.json({ success: true, data: listing });
}

export async function deleteListing(req: Request, res: Response): Promise<void> {
  const listing = await listingService.cancelListing(
    req.params['id'] as string,
    req.user!.id,
    req.user!.role,
  );
  res.json({ success: true, data: listing });
}
