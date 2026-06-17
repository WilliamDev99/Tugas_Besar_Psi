import prisma from '../../config/database';
import { Supplier, Prisma } from '@prisma/client';

export class SupplierRepository {
  async findMany(params: {
    skip?: number;
    take?: number;
    where?: Prisma.SupplierWhereInput;
    orderBy?: Prisma.SupplierFindManyArgs['orderBy'];
    include?: Prisma.SupplierInclude;
  }) {
    return prisma.supplier.findMany(params);
  }

  async count(where?: Prisma.SupplierWhereInput): Promise<number> {
    return prisma.supplier.count({ where });
  }

  async findById(id: number) {
    return prisma.supplier.findUnique({
      where: { id },
      include: {
        _count: {
          select: { products: true, purchases: true }
        }
      }
    });
  }

  async create(data: Prisma.SupplierCreateInput): Promise<Supplier> {
    return prisma.supplier.create({ data });
  }

  async update(id: number, data: Prisma.SupplierUpdateInput): Promise<Supplier> {
    return prisma.supplier.update({
      where: { id },
      data,
    });
  }

  async delete(id: number): Promise<Supplier> {
    return prisma.supplier.delete({
      where: { id },
    });
  }
}
