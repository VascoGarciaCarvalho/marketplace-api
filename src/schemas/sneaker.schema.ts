import { z } from 'zod';

export const createSneakerSchema = z.object({
  brand: z.string().min(1),
  model: z.string().min(1),
  colorway: z.string().min(1),
  sku: z.string().min(1),
  imageUrl: z.string().url().optional(),
});

export const updateSneakerSchema = createSneakerSchema.partial();

export type CreateSneakerDto = z.infer<typeof createSneakerSchema>;
export type UpdateSneakerDto = z.infer<typeof updateSneakerSchema>;
