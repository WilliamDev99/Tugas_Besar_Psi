import prisma from '../../config/database';
import { Category, Prisma } from '@prisma/client';

export class CategoryRepository {
  async findMany(params: {
    skip?: number;
    take?: number;
    where?: Prisma.CategoryWhereInput;
    orderBy?: Prisma.CategoryFindManyArgs['orderBy'];
    include?: Prisma.CategoryInclude;
  }) {
    return prisma.category.findMany(params);
  }

  async count(where?: Prisma.CategoryWhereInput): Promise<number> {
    return prisma.category.count({ where });
  }

  async findById(id: number): Promise<Category | null> {
    return prisma.category.findUnique({
      where: { id },
    });
  }

  async findByName(name: string): Promise<Category | null> {
    return prisma.category.findUnique({
      where: { name },
    });
  }

  async create(data: Prisma.CategoryCreateInput): Promise<Category> {
    return prisma.category.create({ data });
  }

  async update(id: number, data: Prisma.CategoryUpdateInput): Promise<Category> {
    return prisma.category.update({
      where: { id },
      data,
    });
  }

  async delete(id: number): Promise<Category> {
    return prisma.category.delete({
      where: { id },
    });
  }
}
