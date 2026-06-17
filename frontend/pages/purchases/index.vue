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
            placeholder="Cari PO Invoice / Supplier..." 
            class="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all text-sm shadow-sm"
          />
        </div>

        <!-- Date Filters -->
        <input 
          v-model="startDate" 
          @change="fetchPurchases"
          type="date" 
          class="px-4 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none shadow-sm text-slate-600"
        />
        <span class="text-slate-400 text-xs font-bold">s/d</span>
        <input 
          v-model="endDate" 
          @change="fetchPurchases"
          type="date" 
          class="px-4 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none shadow-sm text-slate-600"
        />
      </div>

      <!-- Add Button -->
      <NuxtLink to="/purchases/create" class="btn-primary">
        <i class="pi pi-plus text-xs"></i>
        <span>Restock / Pembelian</span>
      </NuxtLink>
    </div>

    <!-- Purchases Table -->
    <div class="bezel-outer bg-slate-100/50 p-1.5 rounded-3xl">
      <div class="bg-white border border-slate-100 rounded-[calc(2rem-0.5rem)] shadow-sm overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse text-sm">
            <thead>
              <tr class="bg-slate-50/70 border-b border-slate-100 text-slate-400 font-display font-semibold text-xs uppercase">
                <th class="px-6 py-4">No. PO Invoice</th>
                <th class="px-6 py-4">Tanggal Pembelian</th>
                <th class="px-6 py-4">Supplier</th>
                <th class="px-6 py-4">Catatan</th>
                <th class="px-6 py-4 text-right">Total Pembelian</th>
                <th class="px-6 py-4 text-right">Operator</th>
                <th class="px-6 py-4 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-50">
              <tr v-for="po in purchases" :key="po.id" class="text-slate-600 hover:bg-slate-50/30 transition-colors">
                <td class="px-6 py-4 font-bold text-slate-800 font-display">
                  {{ po.invoiceNumber }}
                </td>
                <td class="px-6 py-4 text-slate-500">
                  {{ new Date(po.purchaseDate).toLocaleString('id-ID') }}
                </td>
                <td class="px-6 py-4 text-slate-700 font-semibold">
                  {{ po.supplier?.name || '-' }}
                </td>
                <td class="px-6 py-4 text-slate-400 truncate max-w-[200px]">
                  {{ po.notes || '-' }}
                </td>
                <td class="px-6 py-4 text-right font-bold text-slate-800">
                  Rp {{ Number(po.totalAmount).toLocaleString('id-ID') }}
                </td>
                <td class="px-6 py-4 text-right text-xs">
                  {{ po.user?.name || '-' }}
                </td>
                <td class="px-6 py-4 text-center">
                  <button @click="viewDetail(po.id)" class="px-3 py-1.5 bg-slate-100 hover:bg-emerald-50 hover:text-emerald-600 rounded-lg text-xs font-bold font-display transition-colors">
                    Detail
                  </button>
                </td>
              </tr>
              <tr v-if="purchases.length === 0">
                <td colspan="7" class="px-6 py-8 text-center text-slate-400">
                  Tidak ada riwayat pembelian stok ditemukan.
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

    <!-- Purchase Detail Dialog -->
    <div v-if="showDetailModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div class="w-full max-w-lg bezel-outer bg-slate-100/50 p-2 rounded-[2.5rem]">
        <div class="bg-white border border-slate-100 rounded-[calc(2.5rem-0.5rem)] p-6 shadow-2xl space-y-6">
          <div class="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 class="text-lg font-bold font-display text-slate-800">Detail Pembelian Stok</h3>
            <button @click="showDetailModal = false" class="text-slate-400 hover:text-slate-600 transition-colors"><i class="pi pi-times"></i></button>
          </div>

          <div class="grid grid-cols-2 gap-4 text-xs text-slate-600">
            <div>
              <p class="text-slate-400 font-semibold uppercase tracking-wider mb-0.5">No. PO Invoice</p>
              <p class="font-bold text-slate-800 font-display text-sm">{{ selectedPo.invoiceNumber }}</p>
            </div>
            <div>
              <p class="text-slate-400 font-semibold uppercase tracking-wider mb-0.5">Tanggal Pembelian</p>
              <p class="font-bold text-slate-800 font-display">{{ new Date(selectedPo.purchaseDate).toLocaleString('id-ID') }}</p>
            </div>
            <div>
              <p class="text-slate-400 font-semibold uppercase tracking-wider mb-0.5">Supplier / Vendor</p>
              <p class="font-bold text-slate-800 font-display">{{ selectedPo.supplier?.name }}</p>
            </div>
            <div>
              <p class="text-slate-400 font-semibold uppercase tracking-wider mb-0.5">Operator</p>
              <p class="font-bold text-slate-800 font-display">{{ selectedPo.user?.name || '-' }}</p>
            </div>
          </div>

          <!-- Product items table -->
          <div class="border border-slate-100 rounded-xl overflow-hidden shadow-sm">
            <table class="w-full text-left text-xs border-collapse">
              <thead>
                <tr class="bg-slate-50 font-display font-bold text-slate-500 uppercase text-[10px] border-b border-slate-100">
                  <th class="px-4 py-3">Nama Produk</th>
                  <th class="px-4 py-3 text-right">Harga Beli Satuan</th>
                  <th class="px-4 py-3 text-center">Jumlah</th>
                  <th class="px-4 py-3 text-right">Subtotal</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-50 text-slate-600">
                <tr v-for="item in selectedPo.items" :key="item.id">
                  <td class="px-4 py-3 font-semibold text-slate-800">{{ item.product?.name }}</td>
                  <td class="px-4 py-3 text-right">Rp {{ Number(item.unitPrice).toLocaleString('id-ID') }}</td>
                  <td class="px-4 py-3 text-center">{{ item.quantity }} {{ item.product?.unit }}</td>
                  <td class="px-4 py-3 text-right font-bold text-slate-700">Rp {{ Number(item.subtotal).toLocaleString('id-ID') }}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-1.5 text-xs">
            <div class="flex justify-between font-semibold">
              <span class="text-slate-500">Catatan:</span>
              <span class="text-slate-700 text-right max-w-[200px]">{{ selectedPo.notes || 'Tidak ada catatan' }}</span>
            </div>
            <div class="border-t border-slate-200 pt-2 flex justify-between font-bold text-sm">
              <span class="text-slate-800 font-display">Total Pembelian:</span>
              <span class="text-amber-500 font-display">Rp {{ Number(selectedPo.totalAmount).toLocaleString('id-ID') }}</span>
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

definePageMeta({
  middleware: ['role'],
  allowedRoles: ['ADMIN']
});

const api = useApi();

// Page States
const purchases = ref<any[]>([]);
const meta = ref<any>({ page: 1, limit: 10, total: 0, totalPages: 1 });

// Filter Query States
const searchQuery = ref('');
const startDate = ref('');
const endDate = ref('');
const currentPage = ref(1);

// Detail Dialog States
const showDetailModal = ref(false);
const selectedPo = ref<any>(null);

// Debounced Search
let searchTimeout: any;
const debouncedSearch = () => {
  clearTimeout(searchTimeout);
  searchTimeout = setTimeout(() => {
    currentPage.value = 1;
    fetchPurchases();
  }, 400);
};

const fetchPurchases = async () => {
  try {
    const params: any = {
      page: currentPage.value,
      limit: 10,
    };
    if (searchQuery.value) params.search = searchQuery.value;
    if (startDate.value) params.startDate = startDate.value;
    if (endDate.value) params.endDate = endDate.value;

    const res = await api.get('/purchases', { params });
    if (res.success) {
      purchases.value = res.data;
      meta.value = res.meta;
    }
  } catch (error) {
    console.error('Failed to load purchases history:', error);
  }
};

const changePage = (page: number) => {
  currentPage.value = page;
  fetchPurchases();
};

const viewDetail = async (id: number) => {
  try {
    const res = await api.get(`/purchases/${id}`);
    if (res.success) {
      selectedPo.value = res.data;
      showDetailModal.value = true;
    }
  } catch (error) {
    console.error('Failed to load purchase details:', error);
  }
};

onMounted(() => {
  fetchPurchases();
});
</script>
