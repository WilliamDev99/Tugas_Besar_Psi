import { TransactionRepository } from './transaction.repository';
import { AppError } from '../../middleware/error.middleware';
import { parsePaginationQuery, buildPaginationMeta } from '../../shared/utils/pagination.helper';
import { Prisma } from '@prisma/client';

export class TransactionService {
  private repository = new TransactionRepository();

  async getAllTransactions(query: any) {
    const { skip, take } = parsePaginationQuery(query);
    const page = query.page || 1;
    const limit = query.limit || 10;

    const where: Prisma.TransactionWhereInput = {};

    if (query.search) {
      where.OR = [
        { invoiceNumber: { contains: query.search } },
        { notes: { contains: query.search } },
      ];
    }

    if (query.customerId) {
      where.customerId = query.customerId;
    }

    if (query.paymentMethod) {
      where.paymentMethod = query.paymentMethod;
    }

    if (query.startDate || query.endDate) {
      where.transactionDate = {};
      if (query.startDate) {
        where.transactionDate.gte = new Date(query.startDate);
      }
      if (query.endDate) {
        const end = new Date(query.endDate);
        end.setHours(23, 59, 59, 999);
        where.transactionDate.lte = end;
      }
    }

    const [transactions, total] = await Promise.all([
      this.repository.findMany({
        skip,
        take,
        where,
        orderBy: { id: 'desc' },
        include: {
          customer: { select: { id: true, name: true } },
          user: { select: { id: true, name: true } },
        },
      }),
      this.repository.count(where),
    ]);

    return {
      transactions,
      meta: buildPaginationMeta(total, page, limit),
    };
  }

  async getTransactionById(id: number) {
    const transaction = await this.repository.findById(id);
    if (!transaction) {
      throw new AppError('Transaction not found', 404);
    }
    return transaction;
  }

  async checkout(userId: number, body: any) {
    return this.repository.create({
      ...body,
      userId,
    });
  }
}
