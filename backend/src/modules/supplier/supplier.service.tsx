import { SupplierRepository } from './supplier.repository';
import { AppError } from '../../middleware/error.middleware';
import { parsePaginationQuery, buildPaginationMeta } from '../../shared/utils/pagination.helper';
import { Prisma } from '@prisma/client';

export class SupplierService {
  private repository = new SupplierRepository();

  async getAllSuppliers(query: any) {
    const { skip, take } = parsePaginationQuery(query);
    const page = query.page || 1;
    const limit = query.limit || 10;

    const where: Prisma.SupplierWhereInput = {};

    if (query.search) {
      where.OR = [
        { name: { contains: query.search } },
        { phone: { contains: query.search } },
        { email: { contains: query.search } },
        { address: { contains: query.search } },
      ];
    }

    const [suppliers, total] = await Promise.all([
      this.repository.findMany({
        skip,
        take,
        where,
        orderBy: { id: 'desc' },
        include: {
          _count: {
            select: { products: true, purchases: true }
          }
        }
      }),
      this.repository.count(where),
    ]);

    const formattedSuppliers = suppliers.map((sup: any) => ({
      id: sup.id,
      name: sup.name,
      phone: sup.phone,
      email: sup.email,
      address: sup.address,
      createdAt: sup.createdAt,
      productsCount: sup._count.products,
      purchasesCount: sup._count.purchases
    }));

    return {
      suppliers: formattedSuppliers,
      meta: buildPaginationMeta(total, page, limit),
    };
  }

  async getSupplierById(id: number) {
    const supplier = await this.repository.findById(id);
    if (!supplier) {
      throw new AppError('Supplier not found', 404);
    }
    return supplier;
  }

  async createSupplier(data: any) {
    if (data.email === '') data.email = null;
    return this.repository.create(data);
  }

  async updateSupplier(id: number, data: any) {
    const supplier = await this.repository.findById(id);
    if (!supplier) {
      throw new AppError('Supplier not found', 404);
    }
    if (data.email === '') data.email = null;
    return this.repository.update(id, data);
  }

  async deleteSupplier(id: number) {
    const supplier = await this.repository.findById(id);
    if (!supplier) {
      throw new AppError('Supplier not found', 404);
    }
    
    // Check if supplier has products or purchases
    const checkSup = await this.repository.findById(id);
    const count = checkSup?._count;
    if (count && (count.products > 0 || count.purchases > 0)) {
      throw new AppError('Cannot delete supplier with associated products or purchase records', 400);
    }

    await this.repository.delete(id);
    return { id };
  }
}
