import prisma from '../../config/database';
import { Transaction, Prisma } from '@prisma/client';
import { AppError } from '../../middleware/error.middleware';

export class TransactionRepository {
  async findMany(params: {
    skip?: number;
    take?: number;
    where?: Prisma.TransactionWhereInput;
    orderBy?: Prisma.TransactionFindManyArgs['orderBy'];
    include?: Prisma.TransactionInclude;
  }): Promise<Transaction[]> {
    return prisma.transaction.findMany(params);
  }

  async count(where?: Prisma.TransactionWhereInput): Promise<number> {
    return prisma.transaction.count({ where });
  }

  async findById(id: number): Promise<Transaction | null> {
    return prisma.transaction.findUnique({
      where: { id },
      include: {
        customer: true,
        user: { select: { id: true, name: true } },
        items: {
          include: {
            product: {
              select: { id: true, sku: true, unit: true }
            }
          }
        }
      }
    });
  }

  async create(data: any): Promise<Transaction> {
    return prisma.$transaction(async (tx) => {
      // 1. Validate and fetch all products, locking their rows for update
      const productIds = data.items.map((item: any) => item.productId);
      const dbProducts = await tx.product.findMany({
        where: {
          id: { in: productIds },
          isActive: true
        }
      });

      if (dbProducts.length !== productIds.length) {
        throw new AppError('One or more products are invalid or inactive', 400);
      }

      // Check stock availability
      const productMap = new Map(dbProducts.map((p) => [p.id, p]));
      const itemsToCreate = [];
      let subtotal = 0;

      for (const item of data.items) {
        const product = productMap.get(item.productId);
        if (!product) {
          throw new AppError(`Product ID ${item.productId} not found`, 404);
        }

        if (product.stock < item.quantity) {
          throw new AppError(`Insufficient stock for product ${product.name}. Available: ${product.stock}`, 400);
        }

        const price = Number(product.sellingPrice);
        const itemSubtotal = price * item.quantity;
        subtotal += itemSubtotal;

        itemsToCreate.push({
          productId: product.id,
          productName: product.name,
          productPrice: price,
          quantity: item.quantity,
          subtotal: itemSubtotal
        });
      }

      // Calculate totals
      const discount = data.discount || 0;
      const tax = data.tax || 0;
      const totalAmount = subtotal - discount + tax;

      if (data.paidAmount < totalAmount) {
        throw new AppError(`Paid amount (${data.paidAmount}) is less than total amount (${totalAmount})`, 400);
      }

      const changeAmount = data.paidAmount - totalAmount;

      // 2. Generate invoice number (TRX-YYYYMMDD-XXXX)
      const today = new Date();
      const dateStr = today.getFullYear().toString() +
        (today.getMonth() + 1).toString().padStart(2, '0') +
        today.getDate().toString().padStart(2, '0');

      const lastTrx = await tx.transaction.findFirst({
        where: {
          invoiceNumber: {
            startsWith: `TRX-${dateStr}`
          }
        },
        orderBy: { id: 'desc' }
      });

      let nextNum = 1;
      if (lastTrx) {
        const parts = lastTrx.invoiceNumber.split('-');
        const lastNum = parseInt(parts[parts.length - 1]);
        nextNum = lastNum + 1;
      }
      const invoiceNumber = `TRX-${dateStr}-${nextNum.toString().padStart(4, '0')}`;

      // 3. Decrement stock
      for (const item of data.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: {
            stock: {
              decrement: item.quantity
            }
          }
        });
      }

      // 4. Update Customer Points (1 point per Rp 10.000 spent)
      if (data.customerId) {
        const pointsEarned = Math.floor(totalAmount / 10000);
        if (pointsEarned > 0) {
          await tx.customer.update({
            where: { id: data.customerId },
            data: {
              totalPoints: {
                increment: pointsEarned
              }
            }
          });
        }
      }

      // 5. Create transaction
      const transaction = await tx.transaction.create({
        data: {
          invoiceNumber,
          customerId: data.customerId,
          userId: data.userId,
          subtotal,
          discount,
          tax,
          totalAmount,
          paidAmount: data.paidAmount,
          changeAmount,
          paymentMethod: data.paymentMethod,
          notes: data.notes,
          items: {
            create: itemsToCreate
          }
        },
        include: {
          items: true,
          customer: true
        }
      });

      return transaction;
    });
  }
}
