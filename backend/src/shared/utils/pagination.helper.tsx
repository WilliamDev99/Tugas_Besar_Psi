import { PaginationMeta, PaginationQuery } from '../types';

export interface PrismaPageParams {
  skip: number;
  take: number;
  orderBy?: Record<string, 'asc' | 'desc'>;
}

export const parsePaginationQuery = (query: PaginationQuery): PrismaPageParams => {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(query.limit) || 10));
  const skip = (page - 1) * limit;

  const result: PrismaPageParams = { skip, take: limit };

  if (query.sortBy) {
    result.orderBy = { [query.sortBy]: query.sortOrder || 'asc' };
  }

  return result;
};

export const buildPaginationMeta = (
  total: number,
  page: number,
  limit: number
): PaginationMeta => {
  const totalPages = Math.ceil(total / limit);
  return {
    page,
    limit,
    total,
    totalPages,
    hasNext: page < totalPages,
    hasPrev: page > 1,
  };
};

export const getPageAndLimit = (query: PaginationQuery) => {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(query.limit) || 10));
  return { page, limit };
};
