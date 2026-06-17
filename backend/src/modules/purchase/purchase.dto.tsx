import { z } from 'zod';

export const createPurchaseSchema = z.object({
  body: z.object({
    supplierId: z.number().int({ message: 'Supplier ID must be an integer' }),
    notes: z.string().optional(),
    items: z
      .array(
        z.object({
          productId: z.number().int({ message: 'Product ID must be an integer' }),
          quantity: z.number().int().positive({ message: 'Quantity must be positive' }),
          unitPrice: z.number().positive({ message: 'Unit price must be positive' }),
        })
      )
      .min(1, 'Purchase must have at least 1 item'),
  }),
});

export const purchaseQuerySchema = z.object({
  query: z.object({
    page: z.string().optional().transform((v) => (v ? parseInt(v) : undefined)),
    limit: z.string().optional().transform((v) => (v ? parseInt(v) : undefined)),
    search: z.string().optional(),
    startDate: z.string().optional(),
    endDate: z.string().optional(),
  }),
});
