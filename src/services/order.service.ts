import { prisma } from '../lib/prisma.js';
import { AppError } from '../middleware/error.middleware.js';
import { CreateOrderDto } from '../schemas/order.schema.js';

const orderInclude = {
  listing: {
    include: {
      sneaker: true,
      seller: { select: { id: true, name: true, email: true } },
    },
  },
  buyer: { select: { id: true, name: true, email: true } },
};

// Valid status transitions
const STATUS_TRANSITIONS: Record<string, string[]> = {
  PENDING: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['SHIPPED', 'CANCELLED'],
  SHIPPED: ['DELIVERED'],
  DELIVERED: [],
  CANCELLED: [],
};

// Who can perform each transition
const TRANSITION_ROLES: Record<string, string[]> = {
  CONFIRMED: ['SELLER', 'ADMIN'],
  SHIPPED: ['SELLER', 'ADMIN'],
  DELIVERED: ['BUYER', 'ADMIN'],
  CANCELLED: ['BUYER', 'SELLER', 'ADMIN'],
};

export async function getMyOrders(userId: string, role: string) {
  if (role === 'BUYER') {
    return prisma.order.findMany({
      where: { buyerId: userId },
      include: orderInclude,
      orderBy: { createdAt: 'desc' },
    });
  }
  if (role === 'SELLER') {
    return prisma.order.findMany({
      where: { listing: { sellerId: userId } },
      include: orderInclude,
      orderBy: { createdAt: 'desc' },
    });
  }
  // ADMIN sees all
  return prisma.order.findMany({
    include: orderInclude,
    orderBy: { createdAt: 'desc' },
  });
}

export async function getOrderById(id: string, userId: string, role: string) {
  const order = await prisma.order.findUnique({ where: { id }, include: orderInclude });
  if (!order) {
    throw new AppError(404, 'ORDER_NOT_FOUND', 'Order not found');
  }

  if (
    role !== 'ADMIN' &&
    order.buyerId !== userId &&
    order.listing.sellerId !== userId
  ) {
    throw new AppError(403, 'FORBIDDEN', 'You do not have access to this order');
  }

  return order;
}

export async function createOrder(dto: CreateOrderDto, buyerId: string) {
  return prisma.$transaction(async (tx) => {
    const listing = await tx.listing.findUnique({ where: { id: dto.listingId } });
    if (!listing) {
      throw new AppError(404, 'LISTING_NOT_FOUND', 'Listing not found');
    }
    if (listing.status !== 'ACTIVE') {
      throw new AppError(400, 'LISTING_NOT_ACTIVE', 'This listing is no longer available');
    }
    if (listing.sellerId === buyerId) {
      throw new AppError(400, 'SELF_PURCHASE', 'You cannot buy your own listing');
    }

    const order = await tx.order.create({
      data: {
        listingId: dto.listingId,
        buyerId,
        totalPrice: listing.price,
        status: 'PENDING',
      },
      include: orderInclude,
    });

    await tx.listing.update({
      where: { id: dto.listingId },
      data: { status: 'SOLD' },
    });

    return order;
  });
}

export async function updateOrderStatus(
  id: string,
  newStatus: string,
  userId: string,
  role: string,
) {
  const order = await prisma.order.findUnique({ where: { id }, include: orderInclude });
  if (!order) {
    throw new AppError(404, 'ORDER_NOT_FOUND', 'Order not found');
  }

  const allowed = STATUS_TRANSITIONS[order.status] ?? [];
  if (!allowed.includes(newStatus)) {
    throw new AppError(
      400,
      'INVALID_STATUS_TRANSITION',
      `Cannot transition from ${order.status} to ${newStatus}`,
    );
  }

  const rolesAllowed = TRANSITION_ROLES[newStatus] ?? [];
  if (!rolesAllowed.includes(role)) {
    throw new AppError(403, 'FORBIDDEN', 'You are not allowed to perform this status change');
  }

  // BUYER can only cancel pre-SHIPPED
  if (newStatus === 'CANCELLED' && role === 'BUYER') {
    if (!['PENDING', 'CONFIRMED'].includes(order.status)) {
      throw new AppError(400, 'CANNOT_CANCEL', 'Buyers can only cancel before shipping');
    }
    if (order.buyerId !== userId) {
      throw new AppError(403, 'FORBIDDEN', 'You can only cancel your own orders');
    }
  }

  // SELLER transitions require ownership
  if (role === 'SELLER') {
    if (order.listing.sellerId !== userId) {
      throw new AppError(403, 'FORBIDDEN', 'You can only update orders for your own listings');
    }
  }

  return prisma.order.update({
    where: { id },
    data: { status: newStatus },
    include: orderInclude,
  });
}
