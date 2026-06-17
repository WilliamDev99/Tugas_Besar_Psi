<template>
  <div class="space-y-6">
    <!-- Action Topbar -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <!-- Search and Filters -->
      <div class="flex flex-wrap items-center gap-3 flex-1">
        <div class="relative min-w-[240px] flex-1 sm:flex-initial">
          <i class="pi pi-search absolute left-3.5 top-3.5 text-slate-400"></i>
          <input 
            v-model="searchQuery" 
            @input="debouncedSearch"
            type="text" 
            placeholder="Cari No. Invoice..." 
            class="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all text-sm shadow-sm"
          />
        </div>

        <!-- Date Filters -->
        <input 
          v-model="startDate" 
          @change="fetchTransactions"
          type="date" 
          class="px-4 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none shadow-sm text-slate-600"
        />
        <span class="text-slate-400 text-xs font-bold">s/d</span>
        <input 
          v-model="endDate" 
          @change="fetchTransactions"
          type="date" 
          class="px-4 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none shadow-sm text-slate-600"
        />
      </div>
    </div>

    <!-- Transactions Table -->
    <div class="bezel-outer bg-slate-100/50 p-1.5 rounded-3xl">
      <div class="bg-white border border-slate-100 rounded-[calc(2rem-0.5rem)] shadow-sm overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse text-sm">
            <thead>
              <tr class="bg-slate-50/70 border-b border-slate-100 text-slate-400 font-display font-semibold text-xs uppercase">
                <th class="px-6 py-4">No. Invoice</th>
                <th class="px-6 py-4">Tanggal Transaksi</th>
                <th class="px-6 py-4">Pelanggan</th>
                <th class="px-6 py-4">Metode Bayar</th>
                <th class="px-6 py-4 text-right">Subtotal</th>
                <th class="px-6 py-4 text-right">Diskon</th>
                <th class="px-6 py-4 text-right">Total Transaksi</th>
                <th class="px-6 py-4 text-right">Kasir</th>
                <th class="px-6 py-4 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-50">
              <tr v-for="trx in transactions" :key="trx.id" class="text-slate-600 hover:bg-slate-50/30 transition-colors">
                <td class="px-6 py-4 font-bold text-slate-800 font-display">
                  {{ trx.invoiceNumber }}
                </td>
                <td class="px-6 py-4 text-slate-500">
                  {{ new Date(trx.transactionDate).toLocaleString('id-ID') }}
                </td>
                <td class="px-6 py-4 text-slate-700 font-medium">
                  {{ trx.customer?.name || 'Umum / Non-Member' }}
                </td>
                <td class="px-6 py-4">
                  <span class="px-2 py-0.5 rounded-lg text-[10px] font-bold" 
                        :class="trx.paymentMethod === 'CASH' ? 'bg-emerald-50 text-emerald-600' : trx.paymentMethod === 'QRIS' ? 'bg-indigo-50 text-indigo-600' : 'bg-amber-50 text-amber-600'">
                    {{ trx.paymentMethod }}
                  </span>
                </td>
                <td class="px-6 py-4 text-right">
                  Rp {{ Number(trx.subtotal).toLocaleString('id-ID') }}
                </td>
                <td class="px-6 py-4 text-right text-rose-500">
                  -Rp {{ Number(trx.discount).toLocaleString('id-ID') }}
                </td>
                <td class="px-6 py-4 text-right font-bold text-slate-800">
                  Rp {{ Number(trx.totalAmount).toLocaleString('id-ID') }}
                </td>
                <td class="px-6 py-4 text-right text-xs">
                  {{ trx.user?.name || '-' }}
                </td>
                <td class="px-6 py-4 text-center">
                  <button @click="viewDetail(trx.id)" class="px-3 py-1.5 bg-slate-100 hover:bg-emerald-50 hover:text-emerald-600 rounded-lg text-xs font-bold font-display transition-colors">
                    Detail
                  </button>
                </td>
              </tr>
              <tr v-if="transactions.length === 0">
                <td colspan="9" class="px-6 py-8 text-center text-slate-400">
                  Tidak ada riwayat transaksi ditemukan.
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Pagination Footer -->
        <div class="px-6 py-4 border-t border-slate-100 flex items-center justify-between">
          <span class="text-xs text-slate-400">
            Menampilkan halaman {{ meta.page }} dari {{ meta.totalPages || 1 }} (Total {{ meta.total }} Item)
          </span>
          <div class="flex items-center gap-2">
            <button 
              @click="changePage(meta.page - 1)" 
              :disabled="!meta.hasPrev"
              class="p-2 text-slate-500 hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none rounded-lg border border-slate-200 transition-colors"
            >
              <i class="pi pi-chevron-left text-xs"></i>
            </button>
            <button 
              @click="changePage(meta.page + 1)" 
              :disabled="!meta.hasNext"
              class="p-2 text-slate-500 hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none rounded-lg border border-slate-200 transition-colors"
            >
              <i class="pi pi-chevron-right text-xs"></i>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Transaction Detail Dialog -->
    <div v-if="showDetailModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div class="w-full max-w-lg bezel-outer bg-slate-100/50 p-2 rounded-[2.5rem]">
        <div class="bg-white border border-slate-100 rounded-[calc(2.5rem-0.5rem)] p-6 shadow-2xl space-y-6">
          <div class="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 class="text-lg font-bold font-display text-slate-800">Detail Transaksi</h3>
            <button @click="showDetailModal = false" class="text-slate-400 hover:text-slate-600 transition-colors"><i class="pi pi-times"></i></button>
          </div>

          <div class="grid grid-cols-2 gap-4 text-xs text-slate-600">
            <div>
              <p class="text-slate-400 font-semibold uppercase tracking-wider mb-0.5">No. Invoice</p>
              <p class="font-bold text-slate-800 font-display text-sm">{{ selectedTrx.invoiceNumber }}</p>
            </div>
            <div>
              <p class="text-slate-400 font-semibold uppercase tracking-wider mb-0.5">Tanggal Transaksi</p>
              <p class="font-bold text-slate-800 font-display">{{ new Date(selectedTrx.transactionDate).toLocaleString('id-ID') }}</p>
            </div>
            <div>
              <p class="text-slate-400 font-semibold uppercase tracking-wider mb-0.5">Pelanggan</p>
              <p class="font-bold text-slate-800 font-display">{{ selectedTrx.customer?.name || 'Umum / Non-Member' }}</p>
            </div>
            <div>
              <p class="text-slate-400 font-semibold uppercase tracking-wider mb-0.5">Kasir / Operator</p>
              <p class="font-bold text-slate-800 font-display">{{ selectedTrx.user?.name || '-' }}</p>
            </div>
          </div>

          <!-- Product items table -->
          <div class="border border-slate-100 rounded-xl overflow-hidden shadow-sm">
            <table class="w-full text-left text-xs border-collapse">
              <thead>
                <tr class="bg-slate-50 font-display font-bold text-slate-500 uppercase text-[10px] border-b border-slate-100">
                  <th class="px-4 py-3">Nama Produk</th>
                  <th class="px-4 py-3 text-right">Harga Satuan</th>
                  <th class="px-4 py-3 text-center">Jumlah</th>
                  <th class="px-4 py-3 text-right">Subtotal</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-50 text-slate-600">
                <tr v-for="item in selectedTrx.items" :key="item.id">
                  <td class="px-4 py-3 font-semibold text-slate-800">{{ item.productName }}</td>
                  <td class="px-4 py-3 text-right">Rp {{ Number(item.productPrice).toLocaleString('id-ID') }}</td>
                  <td class="px-4 py-3 text-center">{{ item.quantity }}</td>
                  <td class="px-4 py-3 text-right font-bold text-slate-700">Rp {{ Number(item.subtotal).toLocaleString('id-ID') }}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- Summary list -->
          <div class="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-2 text-xs">
            <div class="flex justify-between font-medium">
              <span class="text-slate-500">Subtotal:</span>
              <span class="font-bold text-slate-800">Rp {{ Number(selectedTrx.subtotal).toLocaleString('id-ID') }}</span>
            </div>
            <div class="flex justify-between font-medium" v-if="Number(selectedTrx.discount) > 0">
              <span class="text-slate-500">Diskon:</span>
              <span class="font-bold text-rose-500">-Rp {{ Number(selectedTrx.discount).toLocaleString('id-ID') }}</span>
            </div>
            <div class="flex justify-between font-medium">
              <span class="text-slate-500">Pajak (10%):</span>
              <span class="font-bold text-slate-800">Rp {{ Number(selectedTrx.tax).toLocaleString('id-ID') }}</span>
            </div>
            <div class="border-t border-slate-200 pt-2 flex justify-between font-bold text-sm">
              <span class="text-slate-800 font-display">Grand Total:</span>
              <span class="text-emerald-500 font-display">Rp {{ Number(selectedTrx.totalAmount).toLocaleString('id-ID') }}</span>
            </div>
            <div class="border-t border-slate-200/50 pt-2 flex justify-between">
              <span class="text-slate-500">Metode Bayar / Diterima / Kembali:</span>
              <span class="font-bold text-slate-700">
                {{ selectedTrx.paymentMethod }} / Rp {{ Number(selectedTrx.paidAmount).toLocaleString('id-ID') }} / Rp {{ Number(selectedTrx.changeAmount).toLocaleString('id-ID') }}
              </span>
            </div>
          </div>

          <div class="flex justify-end pt-3 border-t border-slate-100">
            <button type="button" @click="showDetailModal = false" class="btn-primary py-2 text-xs">Tutup</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useApi } from '~/composables/useApi';

const api = useApi();

// Page States
const transactions = ref<any[]>([]);
const meta = ref<any>({ page: 1, limit: 10, total: 0, totalPages: 1 });

// Filter Query States
const searchQuery = ref('');
const startDate = ref('');
const endDate = ref('');
const currentPage = ref(1);

// Detail Dialog States
const showDetailModal = ref(false);
const selectedTrx = ref<any>(null);

// Debounced Search
let searchTimeout: any;
const debouncedSearch = () => {
  clearTimeout(searchTimeout);
  searchTimeout = setTimeout(() => {
    currentPage.value = 1;
    fetchTransactions();
  }, 400);
};

const fetchTransactions = async () => {
  try {
    const params: any = {
      page: currentPage.value,
      limit: 10,
    };
    if (searchQuery.value) params.search = searchQuery.value;
    if (startDate.value) params.startDate = startDate.value;
    if (endDate.value) params.endDate = endDate.value;

    const res = await api.get('/transactions', { params });
    if (res.success) {
      transactions.value = res.data;
      meta.value = res.meta;
    }
  } catch (error) {
    console.error('Failed to load transactions history:', error);
  }
};

const changePage = (page: number) => {
  currentPage.value = page;
  fetchTransactions();
};

const viewDetail = async (id: number) => {
  try {
    const res = await api.get(`/transactions/${id}`);
    if (res.success) {
      selectedTrx.value = res.data;
      showDetailModal.value = true;
    }
  } catch (error) {
    console.error('Failed to load transaction detail:', error);
  }
};

onMounted(() => {
  fetchTransactions();
});
</script>
