<template>
  <div class="h-[calc(100vh-112px)] flex flex-col lg:flex-row overflow-hidden gap-6">
    <!-- Left Panel: Product Selection Grid -->
    <div class="flex-1 flex flex-col bg-transparent overflow-hidden">
      <!-- Search & Category Header -->
      <div class="p-6 bg-white/60 backdrop-blur-3xl border border-white/40 shadow-[0_8px_32px_-8px_rgba(0,0,0,0.05)] rounded-[2rem] flex flex-col sm:flex-row gap-4 shrink-0 mb-6">
        <!-- Search -->
        <div class="relative flex-1">
          <i class="pi pi-search absolute left-5 top-4 text-slate-400"></i>
          <input 
            v-model="searchQuery" 
            type="text" 
            placeholder="Cari produk..." 
            class="w-full pl-12 pr-5 py-3.5 bg-white border border-slate-200/80 rounded-[1.25rem] focus:bg-white focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500/50 outline-none transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] text-[13px] font-bold font-display shadow-[inset_0_2px_4px_rgba(0,0,0,0.01)]"
          />
        </div>
        <!-- Categories Horizontal Scroll -->
        <div class="flex gap-2 overflow-x-auto pb-1 max-w-full sm:max-w-[500px] custom-scrollbar items-center">
          <button 
            @click="selectedCategory = ''"
            class="px-6 py-3.5 rounded-full text-[13px] font-bold font-display tracking-tight shrink-0 transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)]"
            :class="selectedCategory === '' ? 'bg-slate-800 text-white shadow-[0_4px_16px_rgba(0,0,0,0.2)]' : 'bg-white border border-slate-200/80 text-slate-500 hover:text-slate-800 hover:border-slate-300'"
          >
            Semua
          </button>
          <button 
            v-for="cat in categories" 
            :key="cat.id"
            @click="selectedCategory = cat.id"
            class="px-6 py-3.5 rounded-full text-[13px] font-bold font-display tracking-tight shrink-0 transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)]"
            :class="selectedCategory === cat.id ? 'bg-slate-800 text-white shadow-[0_4px_16px_rgba(0,0,0,0.2)]' : 'bg-white border border-slate-200/80 text-slate-500 hover:text-slate-800 hover:border-slate-300'"
          >
            {{ cat.name }}
          </button>
        </div>
      </div>

      <!-- Products Grid -->
      <div class="flex-1 overflow-y-auto min-h-0 custom-scrollbar pr-2">
        <div class="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-6 pb-6">
          <div 
            v-for="prod in filteredProducts" 
            :key="prod.id"
            @click="addToCart(prod)"
            class="bezel-outer group cursor-pointer active:scale-[0.97] transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)]"
          >
            <div class="bezel-inner flex flex-col h-full !p-3">
              <!-- Product Image -->
              <div class="aspect-[4/3] w-full rounded-[1.25rem] bg-slate-50 border border-slate-100/50 overflow-hidden flex items-center justify-center mb-4 relative">
                <img v-if="prod.image" :src="apiBase.replace('/api', '') + prod.image" class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-[cubic-bezier(0.32,0.72,0,1)]" />
                <i v-else class="pi pi-image text-slate-300 text-3xl"></i>
                
                <!-- Hover overlay -->
                <div class="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              </div>
              
              <div class="px-1 flex-1 flex flex-col justify-between">
                <div>
                  <span class="text-[9px] font-bold uppercase tracking-widest text-slate-400 font-display block mb-1">{{ prod.sku }}</span>
                  <h4 class="font-black text-slate-800 font-display text-sm leading-snug group-hover:text-emerald-500 transition-colors duration-300">{{ prod.name }}</h4>
                </div>

                <div class="flex items-end justify-between mt-4">
                  <span class="text-sm font-black text-emerald-600 font-display">Rp {{ Number(prod.sellingPrice).toLocaleString('id-ID') }}</span>
                  <span class="text-[10px] font-bold px-2 py-1 rounded-md" :class="prod.stock <= prod.minStock ? 'bg-rose-50 text-rose-500' : 'bg-slate-50 text-slate-400'">
                    {{ prod.stock }} {{ prod.unit }}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div v-if="filteredProducts.length === 0" class="flex flex-col items-center justify-center h-full text-slate-400 space-y-2 py-12">
          <i class="pi pi-box text-4xl"></i>
          <p class="text-sm font-display">Tidak ada produk aktif ditemukan</p>
        </div>
      </div>
    </div>

    <!-- Right Panel: Cart Summary & Checkout -->
    <div class="w-full lg:w-[420px] bg-white/80 backdrop-blur-3xl border border-white/60 flex flex-col shrink-0 overflow-hidden shadow-[0_8px_32px_-8px_rgba(0,0,0,0.05)] rounded-[2rem] relative z-10">
      <!-- Cart Header -->
      <div class="p-8 border-b border-slate-100/50 flex items-center justify-between shrink-0">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-full bg-emerald-50 text-emerald-500 flex items-center justify-center border border-emerald-100/50">
            <i class="pi pi-shopping-cart text-lg"></i>
          </div>
          <h3 class="text-xl font-black font-display text-slate-800 tracking-tight">Keranjang</h3>
        </div>
        <button @click="cartStore.clearCart" class="text-[10px] uppercase tracking-widest font-bold text-rose-500 hover:text-rose-600 hover:bg-rose-50 px-3 py-1.5 rounded-full transition-colors flex items-center gap-1.5 font-display">
          <i class="pi pi-trash text-[10px]"></i> Bersihkan
        </button>
      </div>

      <!-- Cart Item List -->
      <div class="flex-1 overflow-y-auto px-8 py-6 space-y-4 min-h-0 custom-scrollbar">
        <div 
          v-for="item in cartStore.items" 
          :key="item.product.id"
          class="flex gap-4 items-center justify-between bg-white border border-slate-100 rounded-[1.5rem] p-4 shadow-sm group"
        >
          <div class="flex-1 min-w-0">
            <span class="font-bold text-slate-800 text-[13px] block truncate font-display">{{ item.product.name }}</span>
            <span class="text-[11px] font-bold text-emerald-500 mt-0.5 block">Rp {{ item.price.toLocaleString('id-ID') }}</span>
          </div>

          <!-- Quantity Controls -->
          <div class="flex items-center bg-slate-50 border border-slate-200/60 rounded-full shadow-inner shrink-0 p-1">
            <button @click="updateQty(item.product.id, item.quantity - 1)" class="w-7 h-7 rounded-full bg-white border border-slate-200/50 flex items-center justify-center text-slate-500 hover:text-rose-500 transition-colors shadow-sm">
              <i class="pi pi-minus text-[10px]"></i>
            </button>
            <span class="px-2 text-[13px] font-black text-slate-800 font-display min-w-[28px] text-center">{{ item.quantity }}</span>
            <button @click="updateQty(item.product.id, item.quantity + 1)" class="w-7 h-7 rounded-full bg-white border border-slate-200/50 flex items-center justify-center text-slate-500 hover:text-emerald-500 transition-colors shadow-sm">
              <i class="pi pi-plus text-[10px]"></i>
            </button>
          </div>

          <!-- Delete single item -->
          <button @click="cartStore.removeItem(item.product.id)" class="w-8 h-8 rounded-full bg-rose-50 text-rose-400 hover:text-white hover:bg-rose-500 transition-colors flex items-center justify-center shrink-0 opacity-0 group-hover:opacity-100">
            <i class="pi pi-times text-[10px] font-bold"></i>
          </button>
        </div>

        <div v-if="cartStore.items.length === 0" class="flex flex-col items-center justify-center h-full text-slate-300 space-y-2 py-12">
          <i class="pi pi-shopping-bag text-3xl"></i>
          <p class="text-xs font-display">Keranjang belanja kosong</p>
        </div>
      </div>

      <!-- Customer & Discount Panel -->
      <div class="p-8 bg-slate-50/80 border-t border-slate-100 shrink-0 space-y-5 rounded-t-[2.5rem]">
        <!-- Customer Select -->
        <div>
          <label class="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 font-display">Pelanggan</label>
          <select 
            v-model="selectedCustomer"
            class="w-full px-4 py-3.5 bg-white border border-slate-200/80 rounded-2xl text-[13px] font-bold font-display outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500/50 text-slate-700 shadow-[inset_0_2px_4px_rgba(0,0,0,0.01)] transition-all duration-300"
          >
            <option :value="null">Umum / Non-Member</option>
            <option v-for="cust in customers" :key="cust.id" :value="cust.id">{{ cust.name }} ({{ cust.totalPoints }} Pts)</option>
          </select>
        </div>

        <!-- Diskon & Pajak -->
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 font-display">Diskon (Rp)</label>
            <input 
              v-model.number="inputDiscount"
              @input="cartStore.setDiscount(inputDiscount)"
              type="number"
              min="0"
              class="w-full px-4 py-3.5 bg-white border border-slate-200/80 rounded-2xl text-[13px] font-bold font-display outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500/50 text-slate-800 shadow-[inset_0_2px_4px_rgba(0,0,0,0.01)] transition-all duration-300"
            />
          </div>
          <div>
            <label class="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 font-display">Pajak (10%)</label>
            <div class="w-full px-4 py-3.5 bg-slate-100/50 border border-slate-200/50 rounded-2xl text-[13px] text-slate-500 font-bold font-display shadow-inner">
              Rp {{ cartStore.taxAmount.toLocaleString('id-ID') }}
            </div>
          </div>
        </div>
      </div>

      <!-- Payment / Checkout footer -->
      <div class="p-8 border-t border-slate-100 bg-white shrink-0 space-y-6">
        <div class="flex items-center justify-between">
          <span class="text-[10px] uppercase tracking-widest font-bold text-slate-400 font-display">Grand Total</span>
          <span class="text-4xl font-black text-slate-800 font-display">Rp {{ cartStore.totalAmount.toLocaleString('id-ID') }}</span>
        </div>

        <button 
          @click="openPaymentModal"
          :disabled="cartStore.items.length === 0"
          class="w-full btn-primary !py-5 !text-[15px] group"
        >
          <span>Selesaikan Transaksi</span>
          <div class="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center ml-2 group-hover:translate-x-1 transition-transform">
            <i class="pi pi-arrow-right text-xs"></i>
          </div>
        </button>
      </div>
    </div>

    <!-- Checkout Payment Dialog -->
    <div v-if="showPaymentModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-md transition-opacity duration-500 ease-[cubic-bezier(0.32,0.72,0,1)]">
      <div class="w-full max-w-lg bezel-outer">
        <div class="bezel-inner p-8 space-y-8">
          <div class="flex items-center justify-between border-b border-slate-100/60 pb-4">
            <h3 class="text-2xl font-black font-display text-slate-800 tracking-tight">Pembayaran</h3>
            <button @click="showPaymentModal = false" class="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 hover:text-rose-500 hover:bg-rose-50 transition-colors"><i class="pi pi-times text-sm"></i></button>
          </div>

          <div class="space-y-6">
            <!-- Payment Method -->
            <div>
              <label class="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3 font-display">Metode Pembayaran</label>
              <div class="grid grid-cols-3 gap-3">
                <button 
                  v-for="method in ['CASH', 'TRANSFER', 'QRIS']"
                  :key="method"
                  @click="paymentMethod = method"
                  class="py-4 rounded-[1.25rem] border font-bold font-display transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] flex flex-col items-center gap-2"
                  :class="paymentMethod === method ? 'border-emerald-500 bg-emerald-50 text-emerald-600 shadow-[0_4px_16px_rgba(16,185,129,0.15)] scale-105' : 'border-slate-200/80 text-slate-500 hover:bg-slate-50'"
                >
                  <i :class="method === 'CASH' ? 'pi pi-money-bill' : method === 'QRIS' ? 'pi pi-qrcode' : 'pi pi-credit-card'" class="text-xl"></i>
                  <span class="text-[11px]">{{ method }}</span>
                </button>
              </div>
            </div>

            <!-- Amount Pay -->
            <div>
              <label class="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3 font-display">Jumlah Bayar Diterima</label>
              <div class="relative">
                <span class="absolute left-5 top-4 text-slate-400 font-bold font-display">Rp</span>
                <input 
                  v-model.number="paidAmount"
                  type="number"
                  required
                  placeholder="0"
                  class="w-full pl-12 pr-5 py-4 bg-white border border-slate-200/80 rounded-[1.25rem] text-slate-800 font-black font-display text-xl focus:bg-white focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500/50 outline-none transition-all duration-300 shadow-[inset_0_2px_4px_rgba(0,0,0,0.02)]"
                />
              </div>
            </div>

            <!-- Quick Cash Suggestions -->
            <div v-if="paymentMethod === 'CASH'" class="flex flex-wrap gap-2">
              <button 
                v-for="suggestion in cashSuggestions" 
                :key="suggestion"
                @click="paidAmount = suggestion"
                class="px-4 py-2 bg-slate-50 border border-slate-200/60 hover:border-slate-300 hover:bg-slate-100 transition-colors text-[11px] font-extrabold text-slate-600 rounded-full font-display shadow-sm active:scale-95"
              >
                Rp {{ suggestion.toLocaleString('id-ID') }}
              </button>
            </div>

            <!-- Summary Calculations -->
            <div class="bg-slate-50/80 p-5 rounded-[1.5rem] border border-slate-100 space-y-3">
              <div class="flex justify-between text-[13px] text-slate-500 font-bold">
                <span>Total Belanja</span>
                <span>Rp {{ cartStore.totalAmount.toLocaleString('id-ID') }}</span>
              </div>
              <div class="flex justify-between text-[13px] text-slate-500 font-bold">
                <span>Total Diterima</span>
                <span>Rp {{ (paidAmount || 0).toLocaleString('id-ID') }}</span>
              </div>
              <div class="border-t border-slate-200/60 pt-3 mt-1 flex justify-between items-center">
                <span class="text-[11px] font-bold uppercase tracking-widest text-slate-400 font-display">Kembalian</span>
                <span class="text-2xl font-black font-display" :class="changeAmount >= 0 ? 'text-emerald-500' : 'text-rose-500'">
                  Rp {{ changeAmount.toLocaleString('id-ID') }}
                </span>
              </div>
            </div>

            <button 
              @click="submitCheckout"
              :disabled="isLoading || changeAmount < 0"
              class="w-full btn-primary !py-5"
            >
              <i v-if="isLoading" class="pi pi-spin pi-spinner text-sm"></i>
              <span>Proses & Cetak Struk</span>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Receipt Preview Dialog -->
    <div v-if="showReceiptModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div class="w-full max-w-sm bezel-outer bg-slate-100/50 p-2 rounded-[2.5rem]">
        <div class="bg-white border border-slate-100 rounded-[calc(2.5rem-0.5rem)] p-6 shadow-2xl space-y-6">
          <div class="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 class="text-lg font-bold font-display text-slate-800">Bukti Transaksi</h3>
            <button @click="closeReceipt" class="text-slate-400 hover:text-slate-600 transition-colors"><i class="pi pi-times"></i></button>
          </div>

          <!-- Struk area -->
          <div class="border-2 border-dashed border-slate-200 p-4 rounded-xl bg-slate-50/50 font-mono text-[10px] text-slate-700 space-y-4" id="receipt-print">
            <div class="text-center space-y-1">
              <h4 class="font-extrabold text-xs uppercase text-slate-800">TOKO HANEUL</h4>
              <p>Jl. Diponegoro No. 12, Bandung</p>
              <p>Telp: 0812345678</p>
              <p class="border-b border-slate-200 border-dashed pb-2"></p>
            </div>

            <div class="space-y-1">
              <p><strong>Invoice:</strong> {{ receiptData.invoiceNumber }}</p>
              <p><strong>Tanggal:</strong> {{ new Date(receiptData.transactionDate).toLocaleString('id-ID') }}</p>
              <p><strong>Kasir:</strong> {{ authStore.user?.name }}</p>
              <p><strong>Pelanggan:</strong> {{ receiptData.customer?.name || 'Umum' }}</p>
              <p class="border-b border-slate-200 border-dashed pb-2"></p>
            </div>

            <div class="space-y-1">
              <div v-for="item in receiptData.items" :key="item.id" class="flex justify-between gap-1">
                <div class="flex-1">
                  <div>{{ item.productName }}</div>
                  <div>{{ item.quantity }} x Rp {{ Number(item.productPrice).toLocaleString('id-ID') }}</div>
                </div>
                <div class="shrink-0 text-right">Rp {{ Number(item.subtotal).toLocaleString('id-ID') }}</div>
              </div>
              <p class="border-b border-slate-200 border-dashed pb-2"></p>
            </div>

            <div class="space-y-1">
              <div class="flex justify-between">
                <span>Subtotal:</span>
                <span>Rp {{ Number(receiptData.subtotal).toLocaleString('id-ID') }}</span>
              </div>
              <div class="flex justify-between" v-if="Number(receiptData.discount) > 0">
                <span>Diskon:</span>
                <span>(Rp {{ Number(receiptData.discount).toLocaleString('id-ID') }})</span>
              </div>
              <div class="flex justify-between">
                <span>Pajak (10%):</span>
                <span>Rp {{ Number(receiptData.tax).toLocaleString('id-ID') }}</span>
              </div>
              <div class="flex justify-between font-bold text-slate-800 text-xs">
                <span>Grand Total:</span>
                <span>Rp {{ Number(receiptData.totalAmount).toLocaleString('id-ID') }}</span>
              </div>
              <p class="border-b border-slate-200 border-dashed pb-2"></p>
            </div>

            <div class="space-y-1">
              <div class="flex justify-between">
                <span>Cara Bayar:</span>
                <span>{{ receiptData.paymentMethod }}</span>
              </div>
              <div class="flex justify-between">
                <span>Bayar:</span>
                <span>Rp {{ Number(receiptData.paidAmount).toLocaleString('id-ID') }}</span>
              </div>
              <div class="flex justify-between">
                <span>Kembali:</span>
                <span>Rp {{ Number(receiptData.changeAmount).toLocaleString('id-ID') }}</span>
              </div>
            </div>

            <div class="text-center pt-4 border-t border-slate-200 border-dashed">
              <p class="font-bold text-slate-800">TERIMA KASIH</p>
              <p>Selamat Belanja Kembali</p>
            </div>
          </div>

          <div class="flex items-center gap-3">
            <button @click="printReceipt" class="flex-1 btn-primary py-2.5 text-xs"><i class="pi pi-print"></i> Cetak Struk</button>
            <button @click="closeReceipt" class="btn-secondary py-2.5 text-xs">Selesai</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useApi } from '~/composables/useApi';
import { useCartStore } from '~/stores/cart';
import { useAuthStore } from '~/stores/auth';
import { useToast } from 'primevue/usetoast';

definePageMeta({
  middleware: ['role'],
  allowedRoles: ['KASIR']
});

const api = useApi();
const cartStore = useCartStore();
const authStore = useAuthStore();
const toast = useToast();
const config = useRuntimeConfig();
const apiBase = (config.public?.apiBase || 'http://localhost:3001/api') as string;

// Page Data States
const products = ref<any[]>([]);
const categories = ref<any[]>([]);
const customers = ref<any[]>([]);

// Query Filters
const searchQuery = ref('');
const selectedCategory = ref<string | number>('');

// Customer selection binding
const selectedCustomer = computed({
  get: () => cartStore.customerId,
  set: (val) => cartStore.setCustomerId(val),
});

const inputDiscount = ref(0);

// Payment Dialog States
const showPaymentModal = ref(false);
const paymentMethod = ref('CASH');
const paidAmount = ref(0);
const isLoading = ref(false);

// Receipt Preview States
const showReceiptModal = ref(false);
const receiptData = ref<any>(null);

const cashSuggestions = computed(() => {
  const total = cartStore.totalAmount;
  if (total <= 0) return [0];

  const multiples = [1000, 2000, 5000, 10000, 20000, 50000, 100000];
  const suggestions = new Set<number>();

  // Suggest exact amount
  suggestions.add(total);

  // Round up to nearest denominations
  multiples.forEach((mult) => {
    if (mult > total) {
      suggestions.add(mult);
    }
    const remainder = total % mult;
    if (remainder > 0) {
      suggestions.add(total + (mult - remainder));
    }
  });

  return Array.from(suggestions)
    .filter((v) => v >= total)
    .sort((a, b) => a - b)
    .slice(0, 5);
});

const changeAmount = computed(() => {
  return (paidAmount.value || 0) - cartStore.totalAmount;
});

const filteredProducts = computed(() => {
  return products.value.filter((p) => {
    const matchSearch =
      p.name.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchQuery.value.toLowerCase());
    const matchCategory = selectedCategory.value === '' || p.categoryId === selectedCategory.value;
    return matchSearch && matchCategory && p.isActive;
  });
});

const addToCart = (product: any) => {
  try {
    cartStore.addItem(product);
    toast.add({
      severity: 'success',
      summary: 'Keranjang',
      detail: `${product.name} ditambahkan`,
      life: 1000,
    });
  } catch (error: any) {
    toast.add({
      severity: 'warn',
      summary: 'Stok Kurang',
      detail: error.message,
      life: 2000,
    });
  }
};

const updateQty = (productId: number, qty: number) => {
  try {
    cartStore.updateQuantity(productId, qty);
  } catch (error: any) {
    toast.add({
      severity: 'warn',
      summary: 'Stok Kurang',
      detail: error.message,
      life: 2000,
    });
  }
};

const openPaymentModal = () => {
  paidAmount.value = cartStore.totalAmount;
  paymentMethod.value = 'CASH';
  showPaymentModal.value = true;
};

const submitCheckout = async () => {
  isLoading.value = true;
  try {
    const payload = {
      customerId: cartStore.customerId,
      discount: cartStore.discount,
      tax: cartStore.taxAmount,
      paidAmount: paidAmount.value,
      paymentMethod: paymentMethod.value,
      notes: cartStore.notes,
      items: cartStore.items.map((item) => ({
        productId: item.product.id,
        quantity: item.quantity,
      })),
    };

    const res = await api.post('/transactions', payload);
    if (res.success) {
      toast.add({
        severity: 'success',
        summary: 'Checkout Berhasil',
        detail: 'Transaksi berhasil disimpan',
        life: 2500,
      });

      receiptData.value = res.data;
      showPaymentModal.value = false;
      showReceiptModal.value = true;
      cartStore.clearCart();
      inputDiscount.value = 0;
      fetchProducts(); // Refresh products stocks
    }
  } catch (error: any) {
    toast.add({
      severity: 'error',
      summary: 'Checkout Gagal',
      detail: error.message || 'Gagal menyimpan transaksi',
      life: 4000,
    });
  } finally {
    isLoading.value = false;
  }
};

const printReceipt = () => {
  const printContent = document.getElementById('receipt-print')?.innerHTML;
  if (!printContent) return;

  const iframe = document.createElement('iframe');
  iframe.style.position = 'absolute';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = 'none';
  document.body.appendChild(iframe);

  const doc = iframe.contentWindow?.document;
  if (doc) {
    doc.open();
    doc.write(`
      <html>
        <head>
          <title>Cetak Struk</title>
          <style>
            body { font-family: monospace; font-size: 10px; margin: 0; padding: 10px; width: 58mm; }
            .text-center { text-align: center; }
            .flex { display: flex; }
            .justify-between { justify-content: space-between; }
            .border-b { border-bottom: 1px dashed #000; }
            .pb-2 { padding-bottom: 5px; }
            .pt-4 { padding-top: 10px; }
            .border-t { border-top: 1px dashed #000; }
          </style>
        </head>
        <body>
          ${printContent}
        </body>
      </html>
    `);
    doc.close();

    setTimeout(() => {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
      setTimeout(() => {
        document.body.removeChild(iframe);
      }, 1000);
    }, 250);
  }
};

const closeReceipt = () => {
  showReceiptModal.value = false;
  receiptData.value = null;
};

const fetchProducts = async () => {
  try {
    const res = await api.get('/products?limit=100');
    if (res.success) {
      products.value = res.data;
    }
  } catch (error) {
    console.error('Failed to load products:', error);
  }
};

const fetchCategories = async () => {
  try {
    const res = await api.get('/categories?limit=100');
    if (res.success) {
      categories.value = res.data;
    }
  } catch (error) {
    console.error('Failed to load categories:', error);
  }
};

const fetchCustomers = async () => {
  try {
    const res = await api.get('/customers?limit=100');
    if (res.success) {
      customers.value = res.data;
    }
  } catch (error) {
    console.error('Failed to load customers:', error);
  }
};

onMounted(() => {
  fetchProducts();
  fetchCategories();
  fetchCustomers();
});
</script>
