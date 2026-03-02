import bcrypt from 'bcryptjs';
import { prisma } from '../lib/prisma.js';
import { AppError } from '../middleware/error.middleware.js';
import { UpdateUserDto } from '../schemas/user.schema.js';

const userSelect = {
  id: true,
  email: true,
  name: true,
  role: true,
  createdAt: true,
  updatedAt: true,
};

export async function getUserById(id: string) {
  const user = await prisma.user.findUnique({ where: { id }, select: userSelect });
  if (!user) {
    throw new AppError(404, 'USER_NOT_FOUND', 'User not found');
  }
  return user;
}

export async function updateUser(id: string, dto: UpdateUserDto, requesterId: string) {
  if (id !== requesterId) {
    throw new AppError(403, 'FORBIDDEN', 'You can only update your own profile');
  }

  const data: Record<string, unknown> = {};
  if (dto.name) data.name = dto.name;
  if (dto.email) data.email = dto.email;
  if (dto.password) data.password = await bcrypt.hash(dto.password, 10);

  const user = await prisma.user.update({
    where: { id },
    data,
    select: userSelect,
  });

  return user;
}
