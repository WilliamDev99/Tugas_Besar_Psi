import { PurchaseRepository } from './purchase.repository';
import { AppError } from '../../middleware/error.middleware';
import { parsePaginationQuery, buildPaginationMeta } from '../../shared/utils/pagination.helper';
import { Prisma } from '@prisma/client';

export class PurchaseService {
  private repository = new PurchaseRepository();

  async getAllPurchases(query: any) {
    const { skip, take } = parsePaginationQuery(query);
    const page = query.page || 1;
    const limit = query.limit || 10;

    const where: Prisma.PurchaseWhereInput = {};

    if (query.search) {
      where.OR = [
        { invoiceNumber: { contains: query.search } },
        { notes: { contains: query.search } },
        { supplier: { name: { contains: query.search } } },
      ];
    }

    if (query.startDate || query.endDate) {
      where.purchaseDate = {};
      if (query.startDate) {
        where.purchaseDate.gte = new Date(query.startDate);
      }
      if (query.endDate) {
        // Set end date to end of day
        const end = new Date(query.endDate);
        end.setHours(23, 59, 59, 999);
        where.purchaseDate.lte = end;
      }
    }

    const [purchases, total] = await Promise.all([
      this.repository.findMany({
        skip,
        take,
        where,
        orderBy: { id: 'desc' },
        include: {
          supplier: { select: { id: true, name: true } },
          user: { select: { id: true, name: true } },
        },
      }),
      this.repository.count(where),
    ]);

    return {
      purchases,
      meta: buildPaginationMeta(total, page, limit),
    };
  }

  async getPurchaseById(id: number) {
    const purchase = await this.repository.findById(id);
    if (!purchase) {
      throw new AppError('Purchase record not found', 404);
    }
    return purchase;
  }

  async createPurchase(userId: number, body: any) {
    // Calculate subtotals and totalAmount
    let totalAmount = 0;
    const items = body.items.map((item: any) => {
      const subtotal = item.quantity * item.unitPrice;
      totalAmount += subtotal;
      return {
        ...item,
        subtotal,
      };
    });

    return this.repository.create({
      supplierId: body.supplierId,
      userId,
      totalAmount,
      notes: body.notes,
      items,
    });
  }
}
