import { ProductRepository } from './product.repository';
import { AppError } from '../../middleware/error.middleware';
import { parsePaginationQuery, buildPaginationMeta } from '../../shared/utils/pagination.helper';
import { Prisma } from '@prisma/client';
import prisma from '../../config/database';
import fs from 'fs';
import path from 'path';

export class ProductService {
  private repository = new ProductRepository();

  async getAllProducts(query: any) {
    const { skip, take } = parsePaginationQuery(query);
    const page = query.page || 1;
    const limit = query.limit || 10;

    const where: Prisma.ProductWhereInput = {};

    if (query.isActive !== undefined) {
      where.isActive = query.isActive;
    }

    if (query.search) {
      where.OR = [
        { name: { contains: query.search } },
        { sku: { contains: query.search } },
        { description: { contains: query.search } },
      ];
    }

    if (query.categoryId) {
      where.categoryId = query.categoryId;
    }

    if (query.supplierId) {
      where.supplierId = query.supplierId;
    }

    if (query.lowStock) {
      where.stock = {
        lte: prisma.product.fields.minStock, // Compare stock to minStock
      };
    }

    // Special query for low stock logic when fields comparison doesn't work easily in MySQL via Prisma
    // We can also fetch raw or just handle in TS. But MySQL allows comparison
    // If Prisma fields doesn't compile, we fallback to a simpler filter or manual DB query.
    // In Prisma 5+: where: { stock: { lte: prisma.product.fields.minStock } } is fully supported!

    const [products, total] = await Promise.all([
      this.repository.findMany({
        skip,
        take,
        where,
        orderBy: { id: 'desc' },
        include: {
          category: { select: { id: true, name: true } },
          supplier: { select: { id: true, name: true } },
        },
      }),
      this.repository.count(where),
    ]);

    return {
      products,
      meta: buildPaginationMeta(total, page, limit),
    };
  }

  async getProductById(id: number) {
    const product = await this.repository.findById(id);
    if (!product) {
      throw new AppError('Product not found', 404);
    }
    return product;
  }

  async createProduct(data: any, file?: Express.Multer.File) {
    const existing = await this.repository.findBySku(data.sku);
    if (existing) {
      throw new AppError('Product SKU already exists', 400);
    }

    let imagePath: string | undefined;
    if (file) {
      imagePath = `/uploads/${file.filename}`;
    }

    const { categoryId, supplierId, ...rest } = data;

    return this.repository.create({
      ...rest,
      image: imagePath,
      category: { connect: { id: categoryId } },
      ...(supplierId && { supplier: { connect: { id: supplierId } } }),
    });
  }

  async updateProduct(id: number, data: any, file?: Express.Multer.File) {
    const product = await this.repository.findById(id);
    if (!product) {
      throw new AppError('Product not found', 404);
    }

    if (data.sku && data.sku !== product.sku) {
      const existing = await this.repository.findBySku(data.sku);
      if (existing) {
        throw new AppError('Product SKU already exists', 400);
      }
    }

    let imagePath = product.image;
    if (file) {
      // Delete old image if exists
      if (product.image) {
        const oldPath = path.join(__dirname, '../../..', product.image);
        if (fs.existsSync(oldPath)) {
          fs.unlinkSync(oldPath);
        }
      }
      imagePath = `/uploads/${file.filename}`;
    }

    const { categoryId, supplierId, ...rest } = data;

    const updateData: Prisma.ProductUpdateInput = {
      ...rest,
      image: imagePath,
    };

    if (categoryId) {
      updateData.category = { connect: { id: categoryId } };
    }

    if (supplierId !== undefined) {
      if (supplierId === null) {
        updateData.supplier = { disconnect: true };
      } else {
        updateData.supplier = { connect: { id: supplierId } };
      }
    }

    return this.repository.update(id, updateData);
  }

  async deleteProduct(id: number) {
    const product = await this.repository.findById(id);
    if (!product) {
      throw new AppError('Product not found', 404);
    }

    // Check if the product has ever been purchased or sold
    const checkProduct = await prisma.product.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            purchaseItems: true,
            transactionItems: true,
          },
        },
      },
    });

    const isUsed =
      (checkProduct?._count?.purchaseItems || 0) > 0 ||
      (checkProduct?._count?.transactionItems || 0) > 0;

    if (isUsed) {
      // Soft delete: turn inactive instead of physical delete
      await this.repository.update(id, { isActive: false });
      return { id, softDeleted: true, message: 'Product set to inactive because it has transaction history' };
    }

    // Delete image file if exists
    if (product.image) {
      const imgPath = path.join(__dirname, '../../..', product.image);
      if (fs.existsSync(imgPath)) {
        fs.unlinkSync(imgPath);
      }
    }

    await this.repository.delete(id);
    return { id, softDeleted: false };
  }
}
