<template>
  <div class="space-y-8">
    <!-- Stat Widgets Bento Grid -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <!-- Total Pendapatan -->
      <div class="bezel-outer">
        <div class="bezel-inner flex items-center justify-between">
          <div>
            <span class="text-[10px] text-slate-400 font-bold uppercase tracking-widest block font-display">Pendapatan Hari Ini</span>
            <h3 class="text-3xl font-black text-slate-800 mt-2 font-display">
              Rp {{ summary?.todayRevenue?.toLocaleString('id-ID') || 0 }}
            </h3>
          </div>
          <div class="w-14 h-14 rounded-2xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center border border-emerald-500/20 shadow-inner">
            <i class="pi pi-wallet text-2xl"></i>
          </div>
        </div>
      </div>

      <!-- Transaksi -->
      <div class="bezel-outer">
        <div class="bezel-inner flex items-center justify-between">
          <div>
            <span class="text-[10px] text-slate-400 font-bold uppercase tracking-widest block font-display">Transaksi Hari Ini</span>
            <h3 class="text-3xl font-black text-slate-800 mt-2 font-display">
              {{ summary?.todayTransactions || 0 }}
            </h3>
          </div>
          <div class="w-14 h-14 rounded-2xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center border border-indigo-500/20 shadow-inner">
            <i class="pi pi-shopping-bag text-2xl"></i>
          </div>
        </div>
      </div>

      <!-- Produk Low Stock -->
      <div class="bezel-outer">
        <div class="bezel-inner flex items-center justify-between">
          <div>
            <span class="text-[10px] text-slate-400 font-bold uppercase tracking-widest block font-display">Stok Menipis</span>
            <h3 class="text-3xl font-black mt-2 font-display" :class="summary?.lowStockProducts > 0 ? 'text-amber-500' : 'text-slate-800'">
              {{ summary?.lowStockProducts || 0 }} <span class="text-xs font-semibold text-slate-400 ml-1">Produk</span>
            </h3>
          </div>
          <div class="w-14 h-14 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center border border-amber-500/20 shadow-inner">
            <i class="pi pi-exclamation-triangle text-2xl"></i>
          </div>
        </div>
      </div>

      <!-- Total Pelanggan -->
      <div class="bezel-outer">
        <div class="bezel-inner flex items-center justify-between">
          <div>
            <span class="text-[10px] text-slate-400 font-bold uppercase tracking-widest block font-display">Total Pelanggan</span>
            <h3 class="text-3xl font-black text-slate-800 mt-2 font-display">
              {{ summary?.totalCustomers || 0 }}
            </h3>
          </div>
          <div class="w-14 h-14 rounded-2xl bg-teal-500/10 text-teal-500 flex items-center justify-center border border-teal-500/20 shadow-inner">
            <i class="pi pi-users text-2xl"></i>
          </div>
        </div>
      </div>
    </div>

    <!-- Charts Section (Conditional load to prevent canvas render issue) -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <!-- Line Chart Sales vs Purchases -->
      <div class="lg:col-span-2 bezel-outer">
        <div class="bezel-inner">
          <div class="flex items-center justify-between mb-6">
            <h3 class="text-xl font-bold font-display text-slate-800 tracking-tight">Tren Transaksi (7 Hari Terakhir)</h3>
            <span class="text-xs text-slate-400 font-display font-bold uppercase tracking-widest bg-slate-50 px-3 py-1 rounded-full">Penjualan vs Pembelian Stok</span>
          </div>
          <div class="h-80" v-if="chartLoaded">
            <Line :data="lineChartData" :options="lineChartOptions" />
          </div>
        </div>
      </div>

      <!-- Bar Chart Top Products -->
      <div class="bezel-outer">
        <div class="bezel-inner">
          <h3 class="text-xl font-bold font-display text-slate-800 mb-6 tracking-tight">Top 5 Produk Terlaris</h3>
          <div class="h-80" v-if="chartLoaded">
            <Bar :data="barChartData" :options="barChartOptions" />
          </div>
        </div>
      </div>
    </div>

    <!-- Tables Bento Section -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <!-- Recent Transactions Table -->
      <div class="bezel-outer">
        <div class="bezel-inner h-full flex flex-col justify-between">
          <div>
            <div class="flex items-center justify-between mb-6">
              <h3 class="text-xl font-bold font-display text-slate-800 tracking-tight">Transaksi Terbaru</h3>
              <NuxtLink to="/transactions" class="text-xs font-bold uppercase tracking-widest text-emerald-500 hover:text-emerald-600 transition-colors font-display bg-emerald-50/50 px-3 py-1.5 rounded-full">
                Semua Transaksi <i class="pi pi-arrow-right text-[10px] ml-1"></i>
              </NuxtLink>
            </div>
            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse text-sm">
                <thead>
                  <tr class="border-b border-slate-100 text-slate-400 font-display font-semibold text-xs uppercase">
                    <th class="pb-3">Invoice</th>
                    <th class="pb-3">Metode</th>
                    <th class="pb-3 text-right">Total</th>
                    <th class="pb-3 text-right">Kasir</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-50">
                  <tr v-for="trx in summary?.recentTransactions" :key="trx.id" class="text-slate-600 hover:bg-slate-50/50 transition-colors">
                    <td class="py-3 font-semibold text-slate-800">{{ trx.invoiceNumber }}</td>
                    <td class="py-3">
                      <span class="px-2 py-0.5 rounded-lg text-[10px] font-bold" 
                            :class="trx.paymentMethod === 'CASH' ? 'bg-emerald-50 text-emerald-600' : trx.paymentMethod === 'QRIS' ? 'bg-indigo-50 text-indigo-600' : 'bg-amber-50 text-amber-600'">
                        {{ trx.paymentMethod }}
                      </span>
                    </td>
                    <td class="py-3 text-right font-bold text-slate-800">Rp {{ Number(trx.totalAmount).toLocaleString('id-ID') }}</td>
                    <td class="py-3 text-right text-xs">{{ trx.user?.name }}</td>
                  </tr>
                  <tr v-if="!summary?.recentTransactions?.length">
                    <td colspan="4" class="py-4 text-center text-slate-400">Belum ada transaksi</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      <!-- Low Stock Alerts Table -->
      <div class="bezel-outer">
        <div class="bezel-inner h-full flex flex-col justify-between">
          <div>
            <div class="flex items-center justify-between mb-6">
              <h3 class="text-xl font-bold font-display text-slate-800 tracking-tight">Stok Menipis</h3>
              <NuxtLink to="/products" class="text-xs font-bold uppercase tracking-widest text-amber-500 hover:text-amber-600 transition-colors font-display bg-amber-50/50 px-3 py-1.5 rounded-full">
                Kelola Stok <i class="pi pi-arrow-right text-[10px] ml-1"></i>
              </NuxtLink>
            </div>
            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse text-sm">
                <thead>
                  <tr class="border-b border-slate-100 text-slate-400 font-display font-semibold text-xs uppercase">
                    <th class="pb-3">SKU</th>
                    <th class="pb-3">Nama Produk</th>
                    <th class="pb-3 text-center">Stok</th>
                    <th class="pb-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-50">
                  <tr v-for="prod in summary?.lowStockAlerts" :key="prod.id" class="text-slate-600 hover:bg-slate-50/50 transition-colors">
                    <td class="py-3 font-semibold text-slate-800">{{ prod.sku }}</td>
                    <td class="py-3 truncate max-w-[150px]">{{ prod.name }}</td>
                    <td class="py-3 text-center font-bold text-slate-700">{{ prod.stock }} / {{ prod.minStock }} {{ prod.unit }}</td>
                    <td class="py-3 text-right">
                      <span class="px-2 py-0.5 rounded-lg text-[10px] font-bold uppercase" 
                            :class="prod.stock === 0 ? 'bg-rose-50 text-rose-600' : 'bg-amber-50 text-amber-600'">
                        {{ prod.stock === 0 ? 'Habis' : 'Menipis' }}
                      </span>
                    </td>
                  </tr>
                  <tr v-if="!summary?.lowStockAlerts?.length">
                    <td colspan="4" class="py-4 text-center text-emerald-500 font-semibold">Semua stok produk aman!</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useApi } from '~/composables/useApi';
import {
  Chart as ChartJS,
  Title,
  Tooltip,
  Legend,
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  BarElement,
} from 'chart.js';
import { Line, Bar } from 'vue-chartjs';

ChartJS.register(
  Title,
  Tooltip,
  Legend,
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  BarElement
);

const api = useApi();
const summary = ref<any>(null);
const chartData = ref<any>(null);
const chartLoaded = ref(false);

const lineChartData = ref<any>({ labels: [], datasets: [] });
const barChartData = ref<any>({ labels: [], datasets: [] });

// Chart Options Configs
const lineChartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      position: 'bottom' as const,
      labels: {
        font: { family: 'DM Sans', size: 11 },
        usePointStyle: true,
      },
    },
  },
  scales: {
    y: {
      grid: { color: '#f1f5f9' },
      ticks: { font: { family: 'DM Sans', size: 10 } },
    },
    x: {
      grid: { display: false },
      ticks: { font: { family: 'DM Sans', size: 10 } },
    },
  },
};

const barChartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
  },
  scales: {
    y: {
      grid: { color: '#f1f5f9' },
      ticks: { font: { family: 'DM Sans', size: 10 } },
    },
    x: {
      grid: { display: false },
      ticks: { font: { family: 'DM Sans', size: 10 } },
    },
  },
};

onMounted(async () => {
  try {
    const summaryRes = await api.get('/dashboard/summary');
    if (summaryRes.success) {
      summary.value = summaryRes.data;
    }

    const chartRes = await api.get('/dashboard/charts');
    if (chartRes.success) {
      chartData.value = chartRes.data;

      // Populate Line Chart Data (Last 7 Days)
      const labels = chartData.value.revenueChart.map((d: any) => d.label);
      const sales = chartData.value.revenueChart.map((d: any) => d.sales);
      const purchases = chartData.value.revenueChart.map((d: any) => d.purchases);

      lineChartData.value = {
        labels,
        datasets: [
          {
            label: 'Penjualan',
            data: sales,
            borderColor: '#10b981', // Emerald green
            backgroundColor: '#10b98122',
            tension: 0.3,
            fill: true,
          },
          {
            label: 'Pembelian Stok',
            data: purchases,
            borderColor: '#f59e0b', // Amber
            backgroundColor: '#f59e0b22',
            tension: 0.3,
            fill: true,
          },
        ],
      };

      // Populate Bar Chart Data (Top 5 Products)
      const barLabels = chartData.value.topProducts.map((p: any) => p.name);
      const barValues = chartData.value.topProducts.map((p: any) => p.quantity);

      barChartData.value = {
        labels: barLabels,
        datasets: [
          {
            label: 'Terjual (Unit)',
            data: barValues,
            backgroundColor: '#6366f1', // Indigo
            borderRadius: 8,
          },
        ],
      };

      chartLoaded.value = true;
    }
  } catch (error) {
    console.error('Failed to load dashboard data:', error);
  }
});
</script>
