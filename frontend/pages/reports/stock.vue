<template>
  <div class="space-y-6">
    <!-- Action Topbar -->
    <div class="bg-white p-6 rounded-2xl border border-slate-200/60 shadow-sm flex items-center justify-between">
      <h3 class="text-md font-bold font-display text-slate-700">Laporan Stok Barang Aktif</h3>
      <div class="flex items-center gap-2">
        <button @click="exportReport('pdf')" class="px-4 py-2 bg-rose-500 hover:bg-rose-600 rounded-xl text-white font-bold text-xs font-display flex items-center gap-1.5 shadow-md shadow-rose-100">
          <i class="pi pi-file-pdf"></i> Export PDF
        </button>
        <button @click="exportReport('excel')" class="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 rounded-xl text-white font-bold text-xs font-display flex items-center gap-1.5 shadow-md shadow-emerald-100">
          <i class="pi pi-file-excel"></i> Export Excel
        </button>
      </div>
    </div>

    <!-- Summary Widgets Grid -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      <div class="bezel-outer bg-slate-100/50 p-1.5 rounded-3xl">
        <div class="bg-white border border-slate-100 rounded-[calc(1.5rem-0.375rem)] p-5 flex items-center justify-between shadow-sm">
          <div>
            <span class="text-[10px] text-slate-400 font-bold uppercase tracking-wider block font-display">Total Produk Aktif</span>
            <h3 class="text-xl font-extrabold text-slate-800 mt-1 font-display">{{ summary.totalProducts }} Produk</h3>
          </div>
          <div class="w-10 h-10 rounded-xl bg-slate-50 text-slate-600 flex items-center justify-center border border-slate-200/50">
            <i class="pi pi-box"></i>
          </div>
        </div>
      </div>

      <div class="bezel-outer bg-slate-100/50 p-1.5 rounded-3xl">
        <div class="bg-white border border-slate-100 rounded-[calc(1.5rem-0.375rem)] p-5 flex items-center justify-between shadow-sm">
          <div>
            <span class="text-[10px] text-slate-400 font-bold uppercase tracking-wider block font-display">Stok Aman / Normal</span>
            <h3 class="text-xl font-extrabold text-emerald-500 mt-1 font-display">{{ summary.normalStockCount }} Produk</h3>
          </div>
          <div class="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-500 flex items-center justify-center border border-emerald-100/50">
            <i class="pi pi-check-circle"></i>
          </div>
        </div>
      </div>

      <div class="bezel-outer bg-slate-100/50 p-1.5 rounded-3xl">
        <div class="bg-white border border-slate-100 rounded-[calc(1.5rem-0.375rem)] p-5 flex items-center justify-between shadow-sm">
          <div>
            <span class="text-[10px] text-slate-400 font-bold uppercase tracking-wider block font-display">Stok Menipis (Warning)</span>
            <h3 class="text-xl font-extrabold text-amber-500 mt-1 font-display">{{ summary.lowStockCount }} Produk</h3>
          </div>
          <div class="w-10 h-10 rounded-xl bg-amber-50 text-amber-500 flex items-center justify-center border border-amber-100/50">
            <i class="pi pi-exclamation-triangle"></i>
          </div>
        </div>
      </div>

      <div class="bezel-outer bg-slate-100/50 p-1.5 rounded-3xl">
        <div class="bg-white border border-slate-100 rounded-[calc(1.5rem-0.375rem)] p-5 flex items-center justify-between shadow-sm">
          <div>
            <span class="text-[10px] text-slate-400 font-bold uppercase tracking-wider block font-display">Total Nilai Aset Stok</span>
            <h3 class="text-xl font-extrabold text-slate-800 mt-1 font-display">Rp {{ summary.totalStockValue.toLocaleString('id-ID') }}</h3>
          </div>
          <div class="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-500 flex items-center justify-center border border-indigo-100/50">
            <i class="pi pi-money-bill"></i>
          </div>
        </div>
      </div>
    </div>

    <!-- Stock Table -->
    <div class="bezel-outer bg-slate-100/50 p-1.5 rounded-3xl">
      <div class="bg-white border border-slate-100 rounded-[calc(2rem-0.5rem)] shadow-sm overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse text-sm">
            <thead>
              <tr class="bg-slate-50/70 border-b border-slate-100 text-slate-400 font-display font-semibold text-xs uppercase">
                <th class="px-6 py-4">SKU / Kode</th>
                <th class="px-6 py-4">Nama Barang</th>
                <th class="px-6 py-4">Kategori</th>
                <th class="px-6 py-4">Supplier</th>
                <th class="px-6 py-4 text-center">Stok Fisik</th>
                <th class="px-6 py-4 text-right">Harga Beli (Asset)</th>
                <th class="px-6 py-4 text-right">Nilai Aset</th>
                <th class="px-6 py-4 text-center">Status</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-50">
              <tr v-for="item in products" :key="item.id" class="text-slate-600 hover:bg-slate-50/30 transition-colors">
                <td class="px-6 py-4 font-mono font-semibold text-xs">{{ item.sku }}</td>
                <td class="px-6 py-4 font-bold text-slate-800 font-display">{{ item.name }}</td>
                <td class="px-6 py-4 text-slate-500">{{ item.category }}</td>
                <td class="px-6 py-4 text-slate-550 text-xs">{{ item.supplier }}</td>
                <td class="px-6 py-4 text-center font-semibold text-slate-700">{{ item.stock }} {{ item.unit }}</td>
                <td class="px-6 py-4 text-right">Rp {{ item.purchasePrice.toLocaleString('id-ID') }}</td>
                <td class="px-6 py-4 text-right font-bold text-slate-800">Rp {{ item.stockValue.toLocaleString('id-ID') }}</td>
                <td class="px-6 py-4 text-center">
                  <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider"
                        :class="item.status === 'SAFE' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100/50' : item.status === 'LOW_STOCK' ? 'bg-amber-50 text-amber-600 border border-amber-100/50' : 'bg-rose-50 text-rose-600 border border-rose-100/50'">
                    {{ item.status === 'SAFE' ? 'Aman' : item.status === 'LOW_STOCK' ? 'Menipis' : 'Habis' }}
                  </span>
                </td>
              </tr>
              <tr v-if="products.length === 0">
                <td colspan="8" class="px-6 py-8 text-center text-slate-400">
                  Tidak ada barang untuk dilaporkan.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useApi } from '~/composables/useApi';
import { useAuthStore } from '~/stores/auth';

definePageMeta({
  middleware: ['role'],
  allowedRoles: ['ADMIN', 'MANAJER']
});

const api = useApi();
const authStore = useAuthStore();

const products = ref<any[]>([]);
const summary = ref({
  totalProducts: 0,
  outOfStockCount: 0,
  lowStockCount: 0,
  normalStockCount: 0,
  totalStockValue: 0
});

const fetchReport = async () => {
  try {
    const res = await api.get('/reports/stock');
    if (res.success) {
      products.value = res.data.products;
      summary.value = res.data.summary;
    }
  } catch (error) {
    console.error('Failed to load stock report:', error);
  }
};

const exportReport = (format: 'pdf' | 'excel') => {
  const config = useRuntimeConfig();
  const apiBase = config.public.apiBase;
  const tokenQuery = authStore.token ? `?token=${authStore.token}` : '';
  const url = `${apiBase}/reports/export/${format}/stock${tokenQuery}`;
  window.open(url, '_blank');
};

onMounted(() => {
  fetchReport();
});
</script>
