import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../lib/prisma.js';
import { AppError } from '../middleware/error.middleware.js';
import { RegisterDto, LoginDto } from '../schemas/auth.schema.js';

export async function register(dto: RegisterDto) {
  const existing = await prisma.user.findUnique({ where: { email: dto.email } });
  if (existing) {
    throw new AppError(409, 'EMAIL_TAKEN', 'Email is already in use');
  }

  const password = await bcrypt.hash(dto.password, 10);
  const user = await prisma.user.create({
    data: { email: dto.email, password, name: dto.name, role: dto.role ?? 'BUYER' },
    select: { id: true, email: true, name: true, role: true, createdAt: true },
  });

  return user;
}

export async function login(dto: LoginDto) {
  const user = await prisma.user.findUnique({ where: { email: dto.email } });
  if (!user) {
    throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password');
  }

  const valid = await bcrypt.compare(dto.password, user.password);
  if (!valid) {
    throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password');
  }

  const token = jwt.sign(
    { sub: user.id, role: user.role, email: user.email },
    process.env.JWT_SECRET!,
    { expiresIn: process.env.JWT_EXPIRES_IN ?? '7d' } as jwt.SignOptions,
  );

  return { token, user: { id: user.id, email: user.email, name: user.name, role: user.role } };
}
