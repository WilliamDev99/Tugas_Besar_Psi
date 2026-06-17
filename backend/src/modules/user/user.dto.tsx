import { z } from 'zod';

export const createUserSchema = z.object({
  body: z.object({
    name: z.string().min(3, 'Name must be at least 3 characters'),
    email: z.string().email('Invalid email address'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    role: z.enum(['ADMIN', 'KASIR', 'MANAJER']).default('KASIR'),
    isActive: z.boolean().default(true),
  }),
});

export const updateUserSchema = z.object({
  body: z.object({
    name: z.string().min(3, 'Name must be at least 3 characters').optional(),
    email: z.string().email('Invalid email address').optional(),
    password: z.string().min(6, 'Password must be at least 6 characters').optional(),
    role: z.enum(['ADMIN', 'KASIR', 'MANAJER']).optional(),
    isActive: z.boolean().optional(),
  }),
});

export const userQuerySchema = z.object({
  query: z.object({
    page: z.string().optional().transform((v) => (v ? parseInt(v) : undefined)),
    limit: z.string().optional().transform((v) => (v ? parseInt(v) : undefined)),
    search: z.string().optional(),
    role: z.enum(['ADMIN', 'KASIR', 'MANAJER']).optional(),
  }),
});
