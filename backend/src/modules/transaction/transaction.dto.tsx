import { z } from 'zod';

export const createTransactionSchema = z.object({
  body: z.object({
    customerId: z.number().int().optional().nullable(),
    discount: z.number().nonnegative().default(0),
    tax: z.number().nonnegative().default(0),
    paidAmount: z.number().positive({ message: 'Paid amount must be positive' }),
    paymentMethod: z.enum(['CASH', 'TRANSFER', 'QRIS']).default('CASH'),
    notes: z.string().optional(),
    items: z
      .array(
        z.object({
          productId: z.number().int({ message: 'Product ID must be an integer' }),
          quantity: z.number().int().positive({ message: 'Quantity must be positive' }),
        })
      )
      .min(1, 'Transaction must have at least 1 item'),
  }),
});

export const transactionQuerySchema = z.object({
  query: z.object({
    page: z.string().optional().transform((v) => (v ? parseInt(v) : undefined)),
    limit: z.string().optional().transform((v) => (v ? parseInt(v) : undefined)),
    search: z.string().optional(),
    customerId: z.string().optional().transform((v) => (v ? parseInt(v) : undefined)),
    paymentMethod: z.enum(['CASH', 'TRANSFER', 'QRIS']).optional(),
    startDate: z.string().optional(),
    endDate: z.string().optional(),
  }),
});
