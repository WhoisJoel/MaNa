import { z } from 'zod';


const productBaseSchema = z.object({
  name: z
    .string({ required_error: 'Name is required' })
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(150, 'Name cannot exceed 150 characters'),

  description: z
    .string()
    .trim()
    .max(2000, 'Description cannot exceed 2000 characters')
    .optional(),

  price: z
    .number({ required_error: 'Price is required', invalid_type_error: 'Price must be a number' })
    .nonnegative('Price cannot be negative')
    .multipleOf(0.01, 'Price can have at most 2 decimal places'), // Ej: 10.005 → inválido

  category: z
    .string({ required_error: 'Category is required' })
    .trim()
    .min(2, 'Category must be at least 2 characters')
    .max(60, 'Category cannot exceed 60 characters')
    .toLowerCase(),

  stock: z
    .number()
    .int('Stock must be an integer')
    .nonnegative('Stock cannot be negative')
    .default(0),

  sku: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z0-9\-_]+$/, 'SKU can only contain letters, numbers, hyphens and underscores')
    .max(50, 'SKU cannot exceed 50 characters')
    .optional(),

  images: z
    .array(z.string().url('Each image must be a valid URL'))
    .max(10, 'Cannot upload more than 10 images')
    .default([]),

  tags: z
    .array(
      z.string().trim().toLowerCase().max(30, 'Each tag cannot exceed 30 characters')
    )
    .max(20, 'Cannot have more than 20 tags')
    .default([]),
});


export const createProductSchema = productBaseSchema;


export const updateProductSchema = productBaseSchema
  .partial()
  .refine(
    (data) => Object.keys(data).length > 0,
    { message: 'At least one field must be provided to update' }
  );


export const getProductsQuerySchema = z.object({
  page: z.coerce
    .number()
    .int()
    .positive()
    .default(1),

  limit: z.coerce
    .number()
    .int()
    .positive()
    .max(100, 'Limit cannot exceed 100')
    .default(10),

  category: z.string().trim().toLowerCase().optional(),

  search: z
    .string()
    .trim()
    .max(100, 'Search term cannot exceed 100 characters')
    .optional(),

  sortBy: z
    .enum(['createdAt', 'price', 'name', 'stock', 'relevance'], {
      errorMap: () => ({ message: 'sortBy must be one of: createdAt, price, name, stock, relevance' }),
    })
    .default('createdAt'),

  order: z.enum(['asc', 'desc']).default('desc'),
});


export const productIdSchema = z.object({
  id: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid product ID format'),
});