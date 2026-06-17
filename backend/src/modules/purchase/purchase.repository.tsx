import prisma from '../../config/database';
import { Purchase, Prisma } from '@prisma/client';

export class PurchaseRepository {
  async findMany(params: {
    skip?: number;
    take?: number;
    where?: Prisma.PurchaseWhereInput;
    orderBy?: Prisma.PurchaseFindManyArgs['orderBy'];
    include?: Prisma.PurchaseInclude;
  }): Promise<Purchase[]> {
    return prisma.purchase.findMany(params);
  }

  async count(where?: Prisma.PurchaseWhereInput): Promise<number> {
    return prisma.purchase.count({ where });
  }

  async findById(id: number): Promise<Purchase | null> {
    return prisma.purchase.findUnique({
      where: { id },
      include: {
        supplier: true,
        user: {
          select: { id: true, name: true, email: true }
        },
        items: {
          include: {
            product: true
          }
        }
      }
    });
  }

  async create(data: any): Promise<Purchase> {
    // We run purchase creation and stock update inside a Prisma Transaction
    return prisma.$transaction(async (tx) => {
      // Generate Invoice Number (e.g. PO-YYYYMMDD-XXXX)
      const today = new Date();
      const dateStr = today.getFullYear().toString() +
        (today.getMonth() + 1).toString().padStart(2, '0') +
        today.getDate().toString().padStart(2, '0');
      
      const lastPurchase = await tx.purchase.findFirst({
        where: {
          invoiceNumber: {
            startsWith: `PO-${dateStr}`
          }
        },
        orderBy: {
          id: 'desc'
        }
      });

      let nextNum = 1;
      if (lastPurchase) {
        const parts = lastPurchase.invoiceNumber.split('-');
        const lastNum = parseInt(parts[parts.length - 1]);
        nextNum = lastNum + 1;
      }
      const invoiceNumber = `PO-${dateStr}-${nextNum.toString().padStart(4, '0')}`;

      // Create purchase record
      const purchase = await tx.purchase.create({
        data: {
          invoiceNumber,
          supplierId: data.supplierId,
          userId: data.userId,
          totalAmount: data.totalAmount,
          notes: data.notes,
          items: {
            create: data.items.map((item: any) => ({
              productId: item.productId,
              quantity: item.quantity,
              unitPrice: item.unitPrice,
              subtotal: item.subtotal
            }))
          }
        },
        include: {
          items: true
        }
      });

      // Update stock & purchasePrice for each product
      for (const item of data.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: {
            stock: {
              increment: item.quantity
            },
            purchasePrice: item.unitPrice // Update last purchase price
          }
        });
      }

      return purchase;
    });
  }
}
