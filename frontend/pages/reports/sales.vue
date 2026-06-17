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
        <!-- Load Report Button -->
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

    <!-- Summary Bento Grid -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      <div class="bezel-outer bg-slate-100/50 p-1.5 rounded-3xl">
        <div class="bg-white border border-slate-100 rounded-[calc(1.5rem-0.375rem)] p-5 flex items-center justify-between shadow-sm">
          <div>
            <span class="text-[10px] text-slate-400 font-bold uppercase tracking-wider block font-display">Volume Transaksi</span>
            <h3 class="text-xl font-extrabold text-slate-800 mt-1 font-display">{{ summary.totalSalesCount }} Transaksi</h3>
          </div>
          <div class="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-500 flex items-center justify-center border border-indigo-100/50">
            <i class="pi pi-chart-line"></i>
          </div>
        </div>
      </div>

      <div class="bezel-outer bg-slate-100/50 p-1.5 rounded-3xl">
        <div class="bg-white border border-slate-100 rounded-[calc(1.5rem-0.375rem)] p-5 flex items-center justify-between shadow-sm">
          <div>
            <span class="text-[10px] text-slate-400 font-bold uppercase tracking-wider block font-display">Omset Penjualan (Kotor)</span>
            <h3 class="text-xl font-extrabold text-slate-800 mt-1 font-display">Rp {{ summary.totalSubtotal.toLocaleString('id-ID') }}</h3>
          </div>
          <div class="w-10 h-10 rounded-xl bg-slate-50 text-slate-600 flex items-center justify-center border border-slate-200/50">
            <i class="pi pi-wallet"></i>
          </div>
        </div>
      </div>

      <div class="bezel-outer bg-slate-100/50 p-1.5 rounded-3xl">
        <div class="bg-white border border-slate-100 rounded-[calc(1.5rem-0.375rem)] p-5 flex items-center justify-between shadow-sm">
          <div>
            <span class="text-[10px] text-slate-400 font-bold uppercase tracking-wider block font-display">Total Potongan Diskon</span>
            <h3 class="text-xl font-extrabold text-rose-500 mt-1 font-display">-Rp {{ summary.totalDiscount.toLocaleString('id-ID') }}</h3>
          </div>
          <div class="w-10 h-10 rounded-xl bg-rose-50 text-rose-500 flex items-center justify-center border border-rose-100/50">
            <i class="pi pi-percentage"></i>
          </div>
        </div>
      </div>

      <div class="bezel-outer bg-slate-100/50 p-1.5 rounded-3xl">
        <div class="bg-white border border-slate-100 rounded-[calc(1.5rem-0.375rem)] p-5 flex items-center justify-between shadow-sm">
          <div>
            <span class="text-[10px] text-slate-400 font-bold uppercase tracking-wider block font-display">Total Pendapatan Bersih</span>
            <h3 class="text-xl font-extrabold text-emerald-500 mt-1 font-display">Rp {{ summary.totalAmount.toLocaleString('id-ID') }}</h3>
          </div>
          <div class="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-500 flex items-center justify-center border border-emerald-100/50">
            <i class="pi pi-check-circle"></i>
          </div>
        </div>
      </div>
    </div>

    <!-- Sales Report Table -->
    <div class="bezel-outer bg-slate-100/50 p-1.5 rounded-3xl">
      <div class="bg-white border border-slate-100 rounded-[calc(2rem-0.5rem)] shadow-sm overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse text-sm">
            <thead>
              <tr class="bg-slate-50/70 border-b border-slate-100 text-slate-400 font-display font-semibold text-xs uppercase">
                <th class="px-6 py-4">No. Invoice</th>
                <th class="px-6 py-4">Tanggal</th>
                <th class="px-6 py-4">Pelanggan</th>
                <th class="px-6 py-4">Metode Pembayaran</th>
                <th class="px-6 py-4 text-right">Subtotal</th>
                <th class="px-6 py-4 text-right">Diskon</th>
                <th class="px-6 py-4 text-right">Pajak</th>
                <th class="px-6 py-4 text-right">Total Akhir</th>
                <th class="px-6 py-4 text-right">Kasir</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-50">
              <tr v-for="trx in transactions" :key="trx.id" class="text-slate-600 hover:bg-slate-50/30 transition-colors">
                <td class="px-6 py-4 font-bold text-slate-800 font-display">{{ trx.invoiceNumber }}</td>
                <td class="px-6 py-4 text-slate-500">{{ new Date(trx.transactionDate).toLocaleDateString('id-ID') }}</td>
                <td class="px-6 py-4 text-slate-700 font-medium">{{ trx.customer?.name || 'Umum' }}</td>
                <td class="px-6 py-4">
                  <span class="px-2 py-0.5 rounded-lg text-[10px] font-bold uppercase" 
                        :class="trx.paymentMethod === 'CASH' ? 'bg-emerald-50 text-emerald-600' : trx.paymentMethod === 'QRIS' ? 'bg-indigo-50 text-indigo-600' : 'bg-amber-50 text-amber-600'">
                    {{ trx.paymentMethod }}
                  </span>
                </td>
                <td class="px-6 py-4 text-right">Rp {{ Number(trx.subtotal).toLocaleString('id-ID') }}</td>
                <td class="px-6 py-4 text-right text-rose-500">-Rp {{ Number(trx.discount).toLocaleString('id-ID') }}</td>
                <td class="px-6 py-4 text-right">Rp {{ Number(trx.tax).toLocaleString('id-ID') }}</td>
                <td class="px-6 py-4 text-right font-bold text-slate-850">Rp {{ Number(trx.totalAmount).toLocaleString('id-ID') }}</td>
                <td class="px-6 py-4 text-right text-xs text-slate-500">{{ trx.user?.name || '-' }}</td>
              </tr>
              <tr v-if="transactions.length === 0">
                <td colspan="9" class="px-6 py-8 text-center text-slate-400">
                  Tidak ada transaksi penjualan di periode ini.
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
  allowedRoles: ['MANAJER']
});

const api = useApi();
const authStore = useAuthStore();

const startDate = ref('');
const endDate = ref('');
const transactions = ref<any[]>([]);
const summary = ref({
  totalSalesCount: 0,
  totalSubtotal: 0,
  totalDiscount: 0,
  totalTax: 0,
  totalAmount: 0
});

const fetchReport = async () => {
  try {
    const params: any = {};
    if (startDate.value) params.startDate = startDate.value;
    if (endDate.value) params.endDate = endDate.value;

    const res = await api.get('/reports/sales', { params });
    if (res.success) {
      transactions.value = res.data.transactions;
      summary.value = res.data.summary;
    }
  } catch (error) {
    console.error('Failed to load sales report:', error);
  }
};

const exportReport = (format: 'pdf' | 'excel') => {
  const params = new URLSearchParams();
  if (startDate.value) params.append('startDate', startDate.value);
  if (endDate.value) params.append('endDate', endDate.value);
  if (authStore.token) params.append('token', authStore.token);

  const config = useRuntimeConfig();
  const apiBase = config.public.apiBase;
  const url = `${apiBase}/reports/export/${format}/sales?${params.toString()}`;
  
  // Trigger file download
  window.open(url, '_blank');
};

onMounted(() => {
  // Set default dates: 30 days ago to today
  const today = new Date();
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(today.getDate() - 30);

  startDate.value = thirtyDaysAgo.toISOString().split('T')[0];
  endDate.value = today.toISOString().split('T')[0];

  fetchReport();
});
</script>
