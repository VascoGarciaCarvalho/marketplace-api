import { prisma } from '../lib/prisma.js';
import { AppError } from '../middleware/error.middleware.js';
import { CreateListingDto, UpdateListingDto } from '../schemas/listing.schema.js';

const listingInclude = {
  sneaker: true,
  seller: { select: { id: true, name: true, email: true } },
};

export interface ListingsQuery {
  brand?: string;
  condition?: string;
  size?: number;
  minPrice?: number;
  maxPrice?: number;
  page?: number;
  pageSize?: number;
}

export async function listListings(query: ListingsQuery) {
  const page = query.page ?? 1;
  const pageSize = query.pageSize ?? 20;
  const skip = (page - 1) * pageSize;

  const where = {
    status: 'ACTIVE',
    ...(query.condition ? { condition: query.condition } : {}),
    ...(query.size ? { size: query.size } : {}),
    ...(query.minPrice || query.maxPrice
      ? {
          price: {
            ...(query.minPrice ? { gte: query.minPrice } : {}),
            ...(query.maxPrice ? { lte: query.maxPrice } : {}),
          },
        }
      : {}),
    ...(query.brand
      ? { sneaker: { brand: { contains: query.brand } } }
      : {}),
  };

  const [total, data] = await prisma.$transaction([
    prisma.listing.count({ where }),
    prisma.listing.findMany({
      where,
      include: listingInclude,
      orderBy: { createdAt: 'desc' },
      skip,
      take: pageSize,
    }),
  ]);

  return { data, meta: { total, page, pageSize } };
}

export async function getListingById(id: string) {
  const listing = await prisma.listing.findUnique({
    where: { id },
    include: listingInclude,
  });
  if (!listing) {
    throw new AppError(404, 'LISTING_NOT_FOUND', 'Listing not found');
  }
  return listing;
}

export async function createListing(dto: CreateListingDto, sellerId: string) {
  const sneaker = await prisma.sneaker.findUnique({ where: { id: dto.sneakerId } });
  if (!sneaker) {
    throw new AppError(404, 'SNEAKER_NOT_FOUND', 'Sneaker not found');
  }

  return prisma.listing.create({
    data: { ...dto, sellerId },
    include: listingInclude,
  });
}

export async function updateListing(id: string, dto: UpdateListingDto, requesterId: string) {
  const listing = await getListingById(id);

  if (listing.sellerId !== requesterId) {
    throw new AppError(403, 'FORBIDDEN', 'You can only update your own listings');
  }

  if (listing.status !== 'ACTIVE') {
    throw new AppError(400, 'LISTING_NOT_ACTIVE', 'Only active listings can be updated');
  }

  return prisma.listing.update({
    where: { id },
    data: dto,
    include: listingInclude,
  });
}

export async function cancelListing(id: string, requesterId: string, requesterRole: string) {
  const listing = await getListingById(id);

  if (listing.sellerId !== requesterId && requesterRole !== 'ADMIN') {
    throw new AppError(403, 'FORBIDDEN', 'You can only cancel your own listings');
  }

  if (listing.status !== 'ACTIVE') {
    throw new AppError(400, 'LISTING_NOT_ACTIVE', 'Only active listings can be cancelled');
  }

  return prisma.listing.update({
    where: { id },
    data: { status: 'CANCELLED' },
    include: listingInclude,
  });
}
