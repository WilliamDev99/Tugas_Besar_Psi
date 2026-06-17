export interface Category {
  id: number;
  name: string;
  description?: string;
  createdAt: string;
  productsCount?: number;
}

export interface Supplier {
  id: number;
  name: string;
  phone?: string;
  email?: string;
  address?: string;
  createdAt: string;
  productsCount?: number;
  purchasesCount?: number;
}

export interface Customer {
  id: number;
  name: string;
  phone?: string;
  email?: string;
  address?: string;
  totalPoints: number;
  createdAt: string;
  transactionsCount?: number;
}

export interface Product {
  id: number;
  sku: string;
  name: string;
  description?: string;
  categoryId: number;
  supplierId?: number;
  purchasePrice: number;
  sellingPrice: number;
  stock: number;
  minStock: number;
  unit: string;
  image?: string;
  isActive: boolean;
  createdAt: string;
  category?: { id: number; name: string };
  supplier?: { id: number; name: string };
}
