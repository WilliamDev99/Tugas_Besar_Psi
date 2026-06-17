import { defineStore } from 'pinia';
import { Product } from '../types';

export interface CartItem {
  product: Product;
  quantity: number;
  price: number;
}

export const useCartStore = defineStore('cart', {
  state: () => ({
    items: [] as CartItem[],
    discount: 0,
    taxRate: 0.1, // 10% VAT
    customerId: null as number | null,
    notes: '',
  }),

  getters: {
    subtotal: (state) => {
      return state.items.reduce((acc, item) => acc + item.price * item.quantity, 0);
    },
    taxAmount(): number {
      return (this.subtotal - this.discount) * this.taxRate;
    },
    totalAmount(): number {
      const amount = this.subtotal - this.discount + this.taxAmount;
      return Math.max(0, amount);
    },
    itemsCount: (state) => {
      return state.items.reduce((acc, item) => acc + item.quantity, 0);
    }
  },

  actions: {
    addItem(product: Product, quantity = 1) {
      const existing = this.items.find((item) => item.product.id === product.id);

      if (existing) {
        // Check stock limit
        if (existing.quantity + quantity > product.stock) {
          throw new Error(`Stok produk tidak mencukupi. Hanya tersedia ${product.stock} ${product.unit}`);
        }
        existing.quantity += quantity;
      } else {
        if (quantity > product.stock) {
          throw new Error(`Stok produk tidak mencukupi. Hanya tersedia ${product.stock} ${product.unit}`);
        }
        this.items.push({
          product,
          quantity,
          price: Number(product.sellingPrice),
        });
      }
    },

    updateQuantity(productId: number, quantity: number) {
      const existing = this.items.find((item) => item.product.id === productId);
      if (existing) {
        if (quantity > existing.product.stock) {
          throw new Error(`Stok produk tidak mencukupi. Hanya tersedia ${existing.product.stock} ${existing.product.unit}`);
        }
        if (quantity <= 0) {
          this.removeItem(productId);
        } else {
          existing.quantity = quantity;
        }
      }
    },

    removeItem(productId: number) {
      this.items = this.items.filter((item) => item.product.id !== productId);
    },

    setDiscount(discount: number) {
      this.discount = Math.max(0, discount);
    },

    setCustomerId(id: number | null) {
      this.customerId = id;
    },

    setNotes(notes: string) {
      this.notes = notes;
    },

    clearCart() {
      this.items = [];
      this.discount = 0;
      this.customerId = null;
      this.notes = '';
    }
  }
});
