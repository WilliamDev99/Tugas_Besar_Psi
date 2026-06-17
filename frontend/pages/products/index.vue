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
            placeholder="Cari produk (Nama atau SKU)..." 
            class="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all text-sm shadow-sm"
          />
        </div>
        <!-- Category Filter -->
        <select 
          v-model="filterCategory" 
          @change="fetchProducts"
          class="px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none shadow-sm text-slate-600"
        >
          <option value="">Semua Kategori</option>
          <option v-for="cat in categories" :key="cat.id" :value="cat.id">{{ cat.name }}</option>
        </select>
        <!-- Status Filter -->
        <select 
          v-model="filterStatus" 
          @change="fetchProducts"
          class="px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none shadow-sm text-slate-600"
        >
          <option value="">Semua Status</option>
          <option value="true">Aktif</option>
          <option value="false">Nonaktif</option>
        </select>
      </div>

      <!-- Add Button -->
      <button v-if="isAdmin" @click="openCreateModal" class="btn-primary">
        <i class="pi pi-plus text-xs"></i>
        <span>Tambah Produk</span>
      </button>
    </div>

    <!-- Products Table -->
    <div class="bezel-outer bg-slate-100/50 p-1.5 rounded-3xl">
      <div class="bg-white border border-slate-100 rounded-[calc(2rem-0.5rem)] shadow-sm overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse text-sm">
            <thead>
              <tr class="bg-slate-50/70 border-b border-slate-100 text-slate-400 font-display font-semibold text-xs uppercase">
                <th class="px-6 py-4">Produk</th>
                <th class="px-6 py-4">Kategori</th>
                <th class="px-6 py-4 text-right">Harga Beli</th>
                <th class="px-6 py-4 text-right">Harga Jual</th>
                <th class="px-6 py-4 text-center">Stok</th>
                <th class="px-6 py-4 text-center">Status</th>
                <th v-if="isAdmin" class="px-6 py-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-50">
              <tr v-for="prod in products" :key="prod.id" class="text-slate-600 hover:bg-slate-50/30 transition-colors">
                <td class="px-6 py-4 flex items-center gap-3">
                  <!-- Product Image -->
                  <div class="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200 overflow-hidden flex items-center justify-center shrink-0">
                    <img v-if="prod.image" :src="apiBase.replace('/api', '') + prod.image" class="w-full h-full object-cover" />
                    <i v-else class="pi pi-image text-slate-400"></i>
                  </div>
                  <div>
                    <span class="font-bold text-slate-800 font-display block leading-tight">{{ prod.name }}</span>
                    <span class="text-[10px] font-mono bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded mt-0.5 inline-block">{{ prod.sku }}</span>
                  </div>
                </td>
                <td class="px-6 py-4 text-slate-500 font-medium">
                  {{ prod.category?.name || '-' }}
                </td>
                <td class="px-6 py-4 text-right font-semibold text-slate-700">
                  Rp {{ Number(prod.purchasePrice).toLocaleString('id-ID') }}
                </td>
                <td class="px-6 py-4 text-right font-bold text-slate-800">
                  Rp {{ Number(prod.sellingPrice).toLocaleString('id-ID') }}
                </td>
                <td class="px-6 py-4 text-center">
                  <span class="font-bold" :class="prod.stock <= prod.minStock ? 'text-rose-500' : 'text-slate-700'">
                    {{ prod.stock }} {{ prod.unit }}
                  </span>
                  <!-- Low Stock Indicator -->
                  <span v-if="prod.stock <= prod.minStock" class="block text-[10px] text-rose-400 font-semibold uppercase mt-0.5">Menipis</span>
                </td>
                <td class="px-6 py-4 text-center">
                  <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider" 
                        :class="prod.isActive ? 'bg-emerald-50 text-emerald-600 border border-emerald-100/50' : 'bg-slate-100 text-slate-400'">
                    {{ prod.isActive ? 'Aktif' : 'Nonaktif' }}
                  </span>
                </td>
                <td v-if="isAdmin" class="px-6 py-4 text-right">
                  <div class="flex justify-end gap-2">
                    <button @click="openEditModal(prod)" class="p-2 text-slate-500 hover:text-emerald-500 hover:bg-emerald-50 rounded-xl transition-colors">
                      <i class="pi pi-pencil"></i>
                    </button>
                    <button @click="confirmDelete(prod)" class="p-2 text-slate-500 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-colors">
                      <i class="pi pi-trash"></i>
                    </button>
                  </div>
                </td>
              </tr>
              <tr v-if="products.length === 0">
                <td colspan="7" class="px-6 py-8 text-center text-slate-400">
                  Tidak ada produk yang ditemukan.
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

    <!-- Product CRUD Dialog (Modal) -->
    <div v-if="showModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div class="w-full max-w-lg bezel-outer bg-slate-100/50 p-2 rounded-[2.5rem]">
        <div class="bg-white border border-slate-100 rounded-[calc(2.5rem-0.5rem)] p-6 shadow-2xl space-y-6">
          <div class="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 class="text-lg font-bold font-display text-slate-800">{{ isEditMode ? 'Edit Produk' : 'Tambah Produk Baru' }}</h3>
            <button @click="showModal = false" class="text-slate-400 hover:text-slate-600 transition-colors"><i class="pi pi-times"></i></button>
          </div>

          <form @submit.prevent="handleSubmit" class="space-y-4">
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 font-display">SKU / Barcode</label>
                <input v-model="form.sku" type="text" required placeholder="Contoh: MKN-001" class="input-premium py-2 text-sm" />
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 font-display">Nama Produk</label>
                <input v-model="form.name" type="text" required placeholder="Contoh: Indomie Goreng" class="input-premium py-2 text-sm" />
              </div>
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 font-display">Kategori</label>
              <select v-model="form.categoryId" required class="input-premium py-2.5 text-sm text-slate-600">
                <option value="" disabled>Pilih Kategori</option>
                <option v-for="cat in categories" :key="cat.id" :value="cat.id">{{ cat.name }}</option>
              </select>
            </div>

            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 font-display">Harga Beli (Rp)</label>
                <input v-model="form.purchasePrice" type="number" required placeholder="0" class="input-premium py-2 text-sm" />
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 font-display">Harga Jual (Rp)</label>
                <input v-model="form.sellingPrice" type="number" required placeholder="0" class="input-premium py-2 text-sm" />
              </div>
            </div>

            <div class="grid grid-cols-3 gap-4">
              <div>
                <label class="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 font-display">Stok Awal</label>
                <input v-model="form.stock" type="number" :disabled="isEditMode" placeholder="0" class="input-premium py-2 text-sm disabled:opacity-50" />
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 font-display">Min. Stok</label>
                <input v-model="form.minStock" type="number" placeholder="5" class="input-premium py-2 text-sm" />
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 font-display">Satuan</label>
                <input v-model="form.unit" type="text" placeholder="pcs" class="input-premium py-2 text-sm" />
              </div>
            </div>

            <!-- Image upload -->
            <div>
              <label class="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 font-display">Gambar Produk</label>
              <input type="file" @change="handleFileUpload" class="w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100" />
            </div>

            <!-- Status Checkbox -->
            <div class="flex items-center gap-2">
              <input v-model="form.isActive" type="checkbox" id="isActive" class="w-4 h-4 text-emerald-500 border-slate-300 rounded focus:ring-emerald-500" />
              <label for="isActive" class="text-xs font-semibold text-slate-600 select-none">Produk Aktif (Dapat dijual)</label>
            </div>

            <div class="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
              <button type="button" @click="showModal = false" class="btn-secondary py-2 text-xs">Batal</button>
              <button type="submit" class="btn-primary py-2 text-xs">Simpan</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useApi } from '~/composables/useApi';
import { useToast } from 'primevue/usetoast';
import { useConfirm } from 'primevue/useconfirm';

definePageMeta({
  middleware: ['role'],
  allowedRoles: ['ADMIN', 'KASIR']
});

const api = useApi();
const toast = useToast();
const confirm = useConfirm();
const config = useRuntimeConfig();
const apiBase = config.public.apiBase;

// Role check for conditional UI
const { isAdmin } = useAuth();

// Page States
const products = ref<any[]>([]);
const categories = ref<any[]>([]);
const meta = ref<any>({ page: 1, limit: 10, total: 0, totalPages: 1 });

// Query Filter States
const searchQuery = ref('');
const filterCategory = ref('');
const filterStatus = ref('true');
const currentPage = ref(1);

// Debounced Search
let searchTimeout: any;
const debouncedSearch = () => {
  clearTimeout(searchTimeout);
  searchTimeout = setTimeout(() => {
    currentPage.value = 1;
    fetchProducts();
  }, 400);
};

// CRUD Modal States
const showModal = ref(false);
const isEditMode = ref(false);
const selectedId = ref<number | null>(null);
const fileData = ref<File | null>(null);

const form = ref({
  sku: '',
  name: '',
  categoryId: '',
  purchasePrice: '',
  sellingPrice: '',
  stock: 0,
  minStock: 5,
  unit: 'pcs',
  isActive: true
});

const openCreateModal = () => {
  isEditMode.value = false;
  selectedId.value = null;
  fileData.value = null;
  form.value = {
    sku: '',
    name: '',
    categoryId: '',
    purchasePrice: '',
    sellingPrice: '',
    stock: 0,
    minStock: 5,
    unit: 'pcs',
    isActive: true
  };
  showModal.value = true;
};

const openEditModal = (prod: any) => {
  isEditMode.value = true;
  selectedId.value = prod.id;
  fileData.value = null;
  form.value = {
    sku: prod.sku,
    name: prod.name,
    categoryId: prod.categoryId,
    purchasePrice: prod.purchasePrice.toString(),
    sellingPrice: prod.sellingPrice.toString(),
    stock: prod.stock,
    minStock: prod.minStock,
    unit: prod.unit,
    isActive: prod.isActive
  };
  showModal.value = true;
};

const handleFileUpload = (event: Event) => {
  const target = event.target as HTMLInputElement;
  if (target.files && target.files.length > 0) {
    fileData.value = target.files[0];
  }
};

const fetchProducts = async () => {
  try {
    const params: any = {
      page: currentPage.value,
      limit: 10,
    };
    if (searchQuery.value) params.search = searchQuery.value;
    if (filterCategory.value) params.categoryId = filterCategory.value;
    if (filterStatus.value !== '') params.isActive = filterStatus.value;

    const res = await api.get('/products', { params });
    if (res.success) {
      products.value = res.data;
      meta.value = res.meta;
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

const changePage = (page: number) => {
  currentPage.value = page;
  fetchProducts();
};

const handleSubmit = async () => {
  try {
    // Construct FormData for multipart image upload
    const formData = new FormData();
    formData.append('sku', form.value.sku);
    formData.append('name', form.value.name);
    formData.append('categoryId', form.value.categoryId.toString());
    formData.append('purchasePrice', form.value.purchasePrice.toString());
    formData.append('sellingPrice', form.value.sellingPrice.toString());
    formData.append('stock', form.value.stock.toString());
    formData.append('minStock', form.value.minStock.toString());
    formData.append('unit', form.value.unit);
    formData.append('isActive', form.value.isActive ? 'true' : 'false');
    
    if (fileData.value) {
      formData.append('image', fileData.value);
    }

    let res;
    if (isEditMode.value && selectedId.value) {
      res = await api.put(`/products/${selectedId.value}`, formData);
    } else {
      res = await api.post('/products', formData);
    }

    if (res.success) {
      toast.add({
        severity: 'success',
        summary: 'Sukses',
        detail: isEditMode.value ? 'Produk berhasil diubah' : 'Produk berhasil ditambahkan',
        life: 3000
      });
      showModal.value = false;
      fetchProducts();
    }
  } catch (error: any) {
    toast.add({
      severity: 'error',
      summary: 'Gagal',
      detail: error.message || 'Gagal memproses data produk',
      life: 4000
    });
  }
};

const confirmDelete = (prod: any) => {
  confirm.require({
    message: `Apakah Anda yakin ingin menghapus produk "${prod.name}"? Jika produk ini memiliki riwayat transaksi, produk hanya akan dinonaktifkan.`,
    header: 'Konfirmasi Hapus',
    icon: 'pi pi-exclamation-triangle',
    acceptClass: 'p-button-danger',
    accept: async () => {
      try {
        const res = await api.delete(`/products/${prod.id}`);
        if (res.success) {
          toast.add({
            severity: 'success',
            summary: 'Sukses',
            detail: res.message || 'Produk berhasil dihapus',
            life: 3000
          });
          fetchProducts();
        }
      } catch (error: any) {
        toast.add({
          severity: 'error',
          summary: 'Gagal',
          detail: error.message || 'Gagal menghapus produk',
          life: 4000
        });
      }
    }
  });
};

onMounted(() => {
  fetchProducts();
  fetchCategories();
});
</script>
