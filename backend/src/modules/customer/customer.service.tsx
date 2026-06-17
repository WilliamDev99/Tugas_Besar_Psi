import { CustomerRepository } from './customer.repository';
import { AppError } from '../../middleware/error.middleware';
import { parsePaginationQuery, buildPaginationMeta } from '../../shared/utils/pagination.helper';
import { Prisma } from '@prisma/client';

export class CustomerService {
  private repository = new CustomerRepository();

  async getAllCustomers(query: any) {
    const { skip, take } = parsePaginationQuery(query);
    const page = query.page || 1;
    const limit = query.limit || 10;

    const where: Prisma.CustomerWhereInput = {};

    if (query.search) {
      where.OR = [
        { name: { contains: query.search } },
        { phone: { contains: query.search } },
        { email: { contains: query.search } },
        { address: { contains: query.search } },
      ];
    }

    const [customers, total] = await Promise.all([
      this.repository.findMany({
        skip,
        take,
        where,
        orderBy: { id: 'desc' },
        include: {
          _count: {
            select: { transactions: true }
          }
        }
      }),
      this.repository.count(where),
    ]);

    const formattedCustomers = customers.map((cust: any) => ({
      id: cust.id,
      name: cust.name,
      phone: cust.phone,
      email: cust.email,
      address: cust.address,
      totalPoints: cust.totalPoints,
      createdAt: cust.createdAt,
      transactionsCount: cust._count.transactions
    }));

    return {
      customers: formattedCustomers,
      meta: buildPaginationMeta(total, page, limit),
    };
  }

  async getCustomerById(id: number) {
    const customer = await this.repository.findById(id);
    if (!customer) {
      throw new AppError('Customer not found', 404);
    }
    return customer;
  }

  async createCustomer(data: any) {
    if (data.email === '') data.email = null;
    return this.repository.create(data);
  }

  async updateCustomer(id: number, data: any) {
    const customer = await this.repository.findById(id);
    if (!customer) {
      throw new AppError('Customer not found', 404);
    }
    if (data.email === '') data.email = null;
    return this.repository.update(id, data);
  }

  async deleteCustomer(id: number) {
    const customer = await this.repository.findById(id);
    if (!customer) {
      throw new AppError('Customer not found', 404);
    }
    
    // Check if customer has transactions
    const checkCust = await this.repository.findById(id);
    const count = checkCust?._count;
    if (count && count.transactions > 0) {
      throw new AppError('Cannot delete customer with transaction history', 400);
    }

    await this.repository.delete(id);
    return { id };
  }
}
