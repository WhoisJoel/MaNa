import { z } from 'zod';

export const productIdParamSchema = z.object({
  id: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid product ID format'),
});

export const getProductViewsQuerySchema = z.object({
  page:  z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
});

export const mostViewedQuerySchema = z.object({
  from:  z.string().datetime({ message: 'from must be ISO 8601' }).optional(),
  to:    z.string().datetime({ message: 'to must be ISO 8601'   }).optional(),
  limit: z.coerce.number().int().positive().max(50).default(10),
});

export const dailyStatsQuerySchema = z.object({
  days: z.coerce.number().int().positive().max(365).default(30),
});

export const purgeQuerySchema = z.object({
  before: z
    .string({ required_error: "'before' date is required" })
    .datetime({ message: "'before' must be ISO 8601 (e.g. 2024-01-01T00:00:00Z)" }),
});