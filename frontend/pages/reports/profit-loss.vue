<template>
  <div class="space-y-6">
    <!-- Filter Topbar -->
    <div class="bg-white p-6 rounded-2xl border border-slate-200/60 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div class="flex flex-wrap items-center gap-3">
        <!-- Start Date -->
        <div>
          <label class="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 font-display">Tanggal Mulai</label>
          <input 
            v-model="startDate" 
            type="date" 
            class="px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none text-slate-700 shadow-inner"
          />
        </div>
        <span class="text-slate-400 font-bold text-xs mt-4">s/d</span>
        <!-- End Date -->
        <div>
          <label class="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 font-display">Tanggal Akhir</label>
          <input 
            v-model="endDate" 
            type="date" 
            class="px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none text-slate-700 shadow-inner"
          />
        </div>
        <button @click="fetchReport" class="btn-secondary py-2 px-4 text-xs font-bold mt-4">
          Terapkan Filter
        </button>
      </div>

      <!-- Export Buttons -->
      <div class="flex items-center gap-2 self-end md:self-auto">
        <button @click="exportReport('pdf')" class="px-4 py-2 bg-rose-500 hover:bg-rose-600 rounded-xl text-white font-bold text-xs font-display flex items-center gap-1.5 shadow-md shadow-rose-100">
          <i class="pi pi-file-pdf"></i> Export PDF
        </button>
        <button @click="exportReport('excel')" class="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 rounded-xl text-white font-bold text-xs font-display flex items-center gap-1.5 shadow-md shadow-emerald-100">
          <i class="pi pi-file-excel"></i> Export Excel
        </button>
      </div>
    </div>

    <!-- Profit and Loss Bento Layout -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <!-- Left side: Summary Statement Card -->
      <div class="lg:col-span-2 bezel-outer bg-slate-100/50 p-1.5 rounded-[2rem]">
        <div class="bg-white border border-slate-100 rounded-[calc(2rem-0.5rem)] p-8 shadow-sm space-y-6">
          <h3 class="text-lg font-bold font-display text-slate-800 border-b border-slate-50 pb-3">Laporan Laba Rugi Bersih</h3>
          
          <div class="space-y-4">
            <!-- Pendapatan Kotor -->
            <div class="flex justify-between items-center text-sm py-2">
              <span class="text-slate-500 font-medium">Total Pendapatan Kotor (Subtotal):</span>
              <span class="font-bold text-slate-800">Rp {{ report.revenue.toLocaleString('id-ID') }}</span>
            </div>

            <!-- Potongan Diskon -->
            <div class="flex justify-between items-center text-sm py-2 text-rose-500">
              <span class="font-medium">Total Diskon Penjualan:</span>
              <span>-(Rp {{ report.discount.toLocaleString('id-ID') }})</span>
            </div>

            <div class="border-t border-slate-100 my-2"></div>

            <!-- Net Sales -->
            <div class="flex justify-between items-center text-sm font-bold text-slate-700 py-2">
              <span>Pendapatan Penjualan Bersih (Net Sales):</span>
              <span>Rp {{ report.netSales.toLocaleString('id-ID') }}</span>
            </div>

            <!-- COGS -->
            <div class="flex justify-between items-center text-sm py-2 text-slate-500">
              <span class="font-medium">Harga Pokok Penjualan (HPP / COGS):</span>
              <span class="font-bold">-(Rp {{ report.cogs.toLocaleString('id-ID') }})</span>
            </div>

            <div class="border-t border-slate-100 my-2"></div>

            <!-- Gross Profit -->
            <div class="flex justify-between items-center py-4 bg-emerald-50/50 px-4 rounded-xl border border-emerald-100/50">
              <span class="text-sm font-bold text-slate-800 font-display">Laba Rugi Kotor (Gross Profit):</span>
              <span class="text-xl font-black font-display text-emerald-500">
                Rp {{ report.grossProfit.toLocaleString('id-ID') }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- Right side: Financial Indicators Bento -->
      <div class="flex flex-col gap-6">
        <!-- Profit Margin widget -->
        <div class="bezel-outer bg-slate-100/50 p-1.5 rounded-[2rem] flex-1">
          <div class="bg-white border border-slate-100 rounded-[calc(2rem-0.5rem)] p-6 shadow-sm h-full flex flex-col justify-between">
            <div>
              <span class="text-[10px] text-slate-400 font-bold uppercase tracking-wider block font-display">Margin Keuntungan Bersih</span>
              <h3 class="text-4xl font-black text-emerald-500 font-display mt-3">
                {{ report.profitMargin.toFixed(1) }}%
              </h3>
            </div>
            <p class="text-xs text-slate-400 leading-normal mt-4">
              Rasio margin keuntungan kotor Anda menunjukkan persentase laba kotor yang didapatkan dari pendapatan penjualan bersih. Semakin tinggi persentase, semakin efisien bisnis Anda.
            </p>
          </div>
        </div>

        <!-- Reference Stock Purchase Expense -->
        <div class="bezel-outer bg-slate-100/50 p-1.5 rounded-[2rem] flex-1">
          <div class="bg-white border border-slate-100 rounded-[calc(2rem-0.5rem)] p-6 shadow-sm h-full flex flex-col justify-between">
            <div>
              <span class="text-[10px] text-slate-400 font-bold uppercase tracking-wider block font-display">Belanja Inventori (Restock)</span>
              <h3 class="text-2xl font-extrabold text-amber-500 font-display mt-3">
                Rp {{ report.stockPurchases.toLocaleString('id-ID') }}
              </h3>
            </div>
            <p class="text-xs text-slate-400 leading-normal mt-4">
              Nilai nominal kas keluar untuk restock barang dari supplier di periode ini. Nilai ini tidak langsung memotong keuntungan melainkan masuk sebagai aset stok.
            </p>
          </div>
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
  allowedRoles: ['MANAJER']
});

const api = useApi();
const authStore = useAuthStore();

const startDate = ref('');
const endDate = ref('');
const report = ref({
  revenue: 0,
  discount: 0,
  netSales: 0,
  cogs: 0,
  grossProfit: 0,
  tax: 0,
  stockPurchases: 0,
  profitMargin: 0
});

const fetchReport = async () => {
  try {
    const params: any = {};
    if (startDate.value) params.startDate = startDate.value;
    if (endDate.value) params.endDate = endDate.value;

    const res = await api.get('/reports/profit-loss', { params });
    if (res.success) {
      report.value = res.data;
    }
  } catch (error) {
    console.error('Failed to load P&L report:', error);
  }
};

const exportReport = (format: 'pdf' | 'excel') => {
  const params = new URLSearchParams();
  if (startDate.value) params.append('startDate', startDate.value);
  if (endDate.value) params.append('endDate', endDate.value);
  if (authStore.token) params.append('token', authStore.token);

  const config = useRuntimeConfig();
  const apiBase = config.public.apiBase;
  const url = `${apiBase}/reports/export/${format}/profit-loss?${params.toString()}`;
  window.open(url, '_blank');
};

onMounted(() => {
  const today = new Date();
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(today.getDate() - 30);

  startDate.value = thirtyDaysAgo.toISOString().split('T')[0];
  endDate.value = today.toISOString().split('T')[0];

  fetchReport();
});
</script>
