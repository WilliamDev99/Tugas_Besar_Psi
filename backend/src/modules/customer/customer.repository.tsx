import prisma from '../../config/database';
import { Customer, Prisma } from '@prisma/client';

export class CustomerRepository {
  async findMany(params: {
    skip?: number;
    take?: number;
    where?: Prisma.CustomerWhereInput;
    orderBy?: Prisma.CustomerFindManyArgs['orderBy'];
    include?: Prisma.CustomerInclude;
  }) {
    return prisma.customer.findMany(params);
  }

  async count(where?: Prisma.CustomerWhereInput): Promise<number> {
    return prisma.customer.count({ where });
  }

  async findById(id: number) {
    return prisma.customer.findUnique({
      where: { id },
      include: {
        _count: {
          select: { transactions: true }
        }
      }
    });
  }

  async create(data: Prisma.CustomerCreateInput): Promise<Customer> {
    return prisma.customer.create({ data });
  }

  async update(id: number, data: Prisma.CustomerUpdateInput): Promise<Customer> {
    return prisma.customer.update({
      where: { id },
      data,
    });
  }

  async delete(id: number): Promise<Customer> {
    return prisma.customer.delete({
      where: { id },
    });
  }
}
