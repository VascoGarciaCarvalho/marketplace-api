import { z } from 'zod';

export const createListingSchema = z.object({
  sneakerId: z.string().cuid(),
  price: z.number().positive(),
  size: z.number().positive(),
  condition: z.enum(['NEW', 'LIKE_NEW', 'USED']),
  description: z.string().optional(),
});

export const updateListingSchema = z.object({
  price: z.number().positive().optional(),
  size: z.number().positive().optional(),
  condition: z.enum(['NEW', 'LIKE_NEW', 'USED']).optional(),
  description: z.string().optional(),
});

export type CreateListingDto = z.infer<typeof createListingSchema>;
export type UpdateListingDto = z.infer<typeof updateListingSchema>;
