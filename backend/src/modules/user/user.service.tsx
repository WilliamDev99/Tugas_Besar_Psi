import bcrypt from 'bcryptjs';
import { UserRepository } from './user.repository';
import { AppError } from '../../middleware/error.middleware';
import { parsePaginationQuery, buildPaginationMeta } from '../../shared/utils/pagination.helper';
import { Prisma } from '@prisma/client';

export class UserService {
  private repository = new UserRepository();

  async getAllUsers(query: any) {
    const { skip, take } = parsePaginationQuery(query);
    const page = query.page || 1;
    const limit = query.limit || 10;

    const where: Prisma.UserWhereInput = {};

    if (query.search) {
      where.OR = [
        { name: { contains: query.search } },
        { email: { contains: query.search } },
      ];
    }

    if (query.role) {
      where.role = query.role;
    }

    const [users, total] = await Promise.all([
      this.repository.findMany({
        skip,
        take,
        where,
        orderBy: { id: 'desc' },
      }),
      this.repository.count(where),
    ]);

    // Exclude password from response
    const usersWithoutPassword = users.map(({ password, ...u }) => u);

    return {
      users: usersWithoutPassword,
      meta: buildPaginationMeta(total, page, limit),
    };
  }

  async getUserById(id: number) {
    const user = await this.repository.findById(id);
    if (!user) {
      throw new AppError('User not found', 404);
    }
    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  async createUser(data: any) {
    const existing = await this.repository.findByEmail(data.email);
    if (existing) {
      throw new AppError('Email already registered', 400);
    }

    const hashedPassword = await bcrypt.hash(data.password, 10);
    const user = await this.repository.create({
      ...data,
      password: hashedPassword,
    });

    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  async updateUser(id: number, data: any) {
    const user = await this.repository.findById(id);
    if (!user) {
      throw new AppError('User not found', 404);
    }

    if (data.email && data.email !== user.email) {
      const existing = await this.repository.findByEmail(data.email);
      if (existing) {
        throw new AppError('Email already registered', 400);
      }
    }

    if (data.password) {
      data.password = await bcrypt.hash(data.password, 10);
    }

    const updated = await this.repository.update(id, data);
    const { password, ...updatedWithoutPassword } = updated;
    return updatedWithoutPassword;
  }

  async deleteUser(id: number) {
    const user = await this.repository.findById(id);
    if (!user) {
      throw new AppError('User not found', 404);
    }
    // Prevent self-deletion
    await this.repository.delete(id);
    return { id };
  }
}
