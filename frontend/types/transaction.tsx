export type PaymentMethod = 'CASH' | 'TRANSFER' | 'QRIS';

export interface PurchaseItem {
  id: number;
  purchaseId: number;
  productId: number;
  quantity: number;
  unitPrice: number;
  subtotal: number;
  product?: { name: string; sku: string; unit: string };
}

export interface Purchase {
  id: number;
  invoiceNumber: string;
  supplierId: number;
  userId: number;
  totalAmount: number;
  notes?: string;
  purchaseDate: string;
  createdAt: string;
  supplier?: { id: number; name: string };
  user?: { id: number; name: string };
  items?: PurchaseItem[];
}

export interface TransactionItem {
  id: number;
  transactionId: number;
  productId: number;
  productName: string;
  productPrice: number;
  quantity: number;
  subtotal: number;
  product?: { id: number; sku: string; unit: string };
}

export interface Transaction {
  id: number;
  invoiceNumber: string;
  customerId?: number;
  userId: number;
  subtotal: number;
  discount: number;
  tax: number;
  totalAmount: number;
  paidAmount: number;
  changeAmount: number;
  paymentMethod: PaymentMethod;
  notes?: string;
  transactionDate: string;
  createdAt: string;
  customer?: { id: number; name: string };
  user?: { id: number; name: string };
  items?: TransactionItem[];
}
