import { z } from 'zod';

export const createProductSchema = z.object({
  body: z.object({
    sku: z.string().min(3, 'SKU must be at least 3 characters'),
    name: z.string().min(3, 'Name must be at least 3 characters'),
    description: z.string().optional(),
    categoryId: z.preprocess((v) => parseInt(v as string), z.number().int()),
    supplierId: z.preprocess((v) => (v ? parseInt(v as string) : undefined), z.number().int().optional()),
    purchasePrice: z.preprocess((v) => parseFloat(v as string), z.number().positive()),
    sellingPrice: z.preprocess((v) => parseFloat(v as string), z.number().positive()),
    stock: z.preprocess((v) => (v ? parseInt(v as string) : 0), z.number().int().nonnegative().default(0)),
    minStock: z.preprocess((v) => (v ? parseInt(v as string) : 5), z.number().int().nonnegative().default(5)),
    unit: z.string().default('pcs'),
    isActive: z.preprocess((v) => v === 'true' || v === true, z.boolean().default(true)),
  }),
});

export const updateProductSchema = z.object({
  body: z.object({
    sku: z.string().min(3).optional(),
    name: z.string().min(3).optional(),
    description: z.string().optional(),
    categoryId: z.preprocess((v) => (v ? parseInt(v as string) : undefined), z.number().int().optional()),
    supplierId: z.preprocess((v) => (v ? parseInt(v as string) : undefined), z.number().int().optional()),
    purchasePrice: z.preprocess((v) => (v ? parseFloat(v as string) : undefined), z.number().positive().optional()),
    sellingPrice: z.preprocess((v) => (v ? parseFloat(v as string) : undefined), z.number().positive().optional()),
    stock: z.preprocess((v) => (v ? parseInt(v as string) : undefined), z.number().int().nonnegative().optional()),
    minStock: z.preprocess((v) => (v ? parseInt(v as string) : undefined), z.number().int().nonnegative().optional()),
    unit: z.string().optional(),
    isActive: z.preprocess((v) => (v !== undefined ? v === 'true' || v === true : undefined), z.boolean().optional()),
  }),
});

export const productQuerySchema = z.object({
  query: z.object({
    page: z.string().optional().transform((v) => (v ? parseInt(v) : undefined)),
    limit: z.string().optional().transform((v) => (v ? parseInt(v) : undefined)),
    search: z.string().optional(),
    categoryId: z.string().optional().transform((v) => (v ? parseInt(v) : undefined)),
    supplierId: z.string().optional().transform((v) => (v ? parseInt(v) : undefined)),
    lowStock: z.string().optional().transform((v) => v === 'true'),
    isActive: z.string().optional().transform((v) => (v === 'true' ? true : v === 'false' ? false : undefined)),
  }),
});
