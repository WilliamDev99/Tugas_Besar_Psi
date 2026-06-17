import { CategoryRepository } from './category.repository';
import { AppError } from '../../middleware/error.middleware';
import { parsePaginationQuery, buildPaginationMeta } from '../../shared/utils/pagination.helper';
import { Prisma } from '@prisma/client';

export class CategoryService {
  private repository = new CategoryRepository();

  async getAllCategories(query: any) {
    const { skip, take } = parsePaginationQuery(query);
    const page = query.page || 1;
    const limit = query.limit || 10;

    const where: Prisma.CategoryWhereInput = {};

    if (query.search) {
      where.OR = [
        { name: { contains: query.search } },
        { description: { contains: query.search } },
      ];
    }

    const [categories, total] = await Promise.all([
      this.repository.findMany({
        skip,
        take,
        where,
        orderBy: { id: 'desc' },
        include: {
          _count: {
            select: { products: true }
          }
        }
      }),
      this.repository.count(where),
    ]);

    const formattedCategories = categories.map((cat: any) => ({
      id: cat.id,
      name: cat.name,
      description: cat.description,
      createdAt: cat.createdAt,
      productsCount: cat._count.products
    }));

    return {
      categories: formattedCategories,
      meta: buildPaginationMeta(total, page, limit),
    };
  }

  async getCategoryById(id: number) {
    const category = await this.repository.findById(id);
    if (!category) {
      throw new AppError('Category not found', 404);
    }
    return category;
  }

  async createCategory(data: any) {
    const existing = await this.repository.findByName(data.name);
    if (existing) {
      throw new AppError('Category name already exists', 400);
    }
    return this.repository.create(data);
  }

  async updateCategory(id: number, data: any) {
    const category = await this.repository.findById(id);
    if (!category) {
      throw new AppError('Category not found', 404);
    }

    if (data.name && data.name !== category.name) {
      const existing = await this.repository.findByName(data.name);
      if (existing) {
        throw new AppError('Category name already exists', 400);
      }
    }

    return this.repository.update(id, data);
  }

  async deleteCategory(id: number) {
    const category = await this.repository.findById(id);
    if (!category) {
      throw new AppError('Category not found', 404);
    }
    
    // Check if category has products
    const categoriesWithCount = await this.repository.findMany({
      where: { id },
      include: { _count: { select: { products: true } } }
    });

    const productsCount = (categoriesWithCount[0] as any)?._count?.products || 0;
    if (productsCount > 0) {
      throw new AppError('Cannot delete category with associated products', 400);
    }

    await this.repository.delete(id);
    return { id };
  }
}
