import { prisma } from '../lib/prisma.js';
import { AppError } from '../middleware/error.middleware.js';
import { CreateSneakerDto, UpdateSneakerDto } from '../schemas/sneaker.schema.js';

export async function listSneakers(brand?: string, model?: string) {
  return prisma.sneaker.findMany({
    where: {
      ...(brand ? { brand: { contains: brand } } : {}),
      ...(model ? { model: { contains: model } } : {}),
    },
    orderBy: { createdAt: 'desc' },
  });
}

export async function getSneakerById(id: string) {
  const sneaker = await prisma.sneaker.findUnique({ where: { id } });
  if (!sneaker) {
    throw new AppError(404, 'SNEAKER_NOT_FOUND', 'Sneaker not found');
  }
  return sneaker;
}

export async function createSneaker(dto: CreateSneakerDto) {
  return prisma.sneaker.create({ data: dto });
}

export async function updateSneaker(id: string, dto: UpdateSneakerDto) {
  await getSneakerById(id);
  return prisma.sneaker.update({ where: { id }, data: dto });
}

export async function deleteSneaker(id: string) {
  await getSneakerById(id);
  await prisma.sneaker.delete({ where: { id } });
}
