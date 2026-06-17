<template>
  <div class="space-y-6">
    <!-- Action Topbar -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <!-- Search Filter -->
      <div class="relative min-w-[240px] flex-1 sm:flex-initial">
        <i class="pi pi-search absolute left-3.5 top-3.5 text-slate-400"></i>
        <input 
          v-model="searchQuery" 
          @input="debouncedSearch"
          type="text" 
          placeholder="Cari kategori..." 
          class="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all text-sm shadow-sm"
        />
      </div>

      <!-- Add Button -->
      <button @click="openCreateModal" class="btn-primary">
        <i class="pi pi-plus text-xs"></i>
        <span>Tambah Kategori</span>
      </button>
    </div>

    <!-- Categories Table -->
    <div class="bezel-outer bg-slate-100/50 p-1.5 rounded-3xl">
      <div class="bg-white border border-slate-100 rounded-[calc(2rem-0.5rem)] shadow-sm overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse text-sm">
            <thead>
              <tr class="bg-slate-50/70 border-b border-slate-100 text-slate-400 font-display font-semibold text-xs uppercase">
                <th class="px-6 py-4">Nama Kategori</th>
                <th class="px-6 py-4">Deskripsi</th>
                <th class="px-6 py-4 text-center">Jumlah Produk</th>
                <th class="px-6 py-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-50">
              <tr v-for="cat in categories" :key="cat.id" class="text-slate-600 hover:bg-slate-50/30 transition-colors">
                <td class="px-6 py-4 font-bold text-slate-800 font-display">
                  {{ cat.name }}
                </td>
                <td class="px-6 py-4 text-slate-500">
                  {{ cat.description || '-' }}
                </td>
                <td class="px-6 py-4 text-center font-semibold text-slate-700">
                  {{ cat.productsCount || 0 }} Item
                </td>
                <td class="px-6 py-4 text-right">
                  <div class="flex justify-end gap-2">
                    <button @click="openEditModal(cat)" class="p-2 text-slate-500 hover:text-emerald-500 hover:bg-emerald-50 rounded-xl transition-colors">
                      <i class="pi pi-pencil"></i>
                    </button>
                    <button @click="confirmDelete(cat)" class="p-2 text-slate-500 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-colors">
                      <i class="pi pi-trash"></i>
                    </button>
                  </div>
                </td>
              </tr>
              <tr v-if="categories.length === 0">
                <td colspan="4" class="px-6 py-8 text-center text-slate-400">
                  Tidak ada kategori yang ditemukan.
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

    <!-- Category CRUD Dialog -->
    <div v-if="showModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div class="w-full max-w-md bezel-outer bg-slate-100/50 p-2 rounded-[2.5rem]">
        <div class="bg-white border border-slate-100 rounded-[calc(2.5rem-0.5rem)] p-6 shadow-2xl space-y-6">
          <div class="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 class="text-lg font-bold font-display text-slate-800">{{ isEditMode ? 'Edit Kategori' : 'Tambah Kategori Baru' }}</h3>
            <button @click="showModal = false" class="text-slate-400 hover:text-slate-600 transition-colors"><i class="pi pi-times"></i></button>
          </div>

          <form @submit.prevent="handleSubmit" class="space-y-4">
            <div>
              <label class="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 font-display">Nama Kategori</label>
              <input v-model="form.name" type="text" required placeholder="Contoh: Makanan, Minuman, Elektronik" class="input-premium py-2.5 text-sm" />
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 font-display">Deskripsi</label>
              <textarea v-model="form.description" rows="3" placeholder="Deskripsi singkat kategori produk..." class="input-premium py-2 text-sm resize-none"></textarea>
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
  allowedRoles: ['ADMIN']
});

const api = useApi();
const toast = useToast();
const confirm = useConfirm();

// Page States
const categories = ref<any[]>([]);
const meta = ref<any>({ page: 1, limit: 10, total: 0, totalPages: 1 });

// Filter Query States
const searchQuery = ref('');
const currentPage = ref(1);

// Debounced Search
let searchTimeout: any;
const debouncedSearch = () => {
  clearTimeout(searchTimeout);
  searchTimeout = setTimeout(() => {
    currentPage.value = 1;
    fetchCategories();
  }, 400);
};

// CRUD Modal States
const showModal = ref(false);
const isEditMode = ref(false);
const selectedId = ref<number | null>(null);

const form = ref({
  name: '',
  description: ''
});

const openCreateModal = () => {
  isEditMode.value = false;
  selectedId.value = null;
  form.value = {
    name: '',
    description: ''
  };
  showModal.value = true;
};

const openEditModal = (cat: any) => {
  isEditMode.value = true;
  selectedId.value = cat.id;
  form.value = {
    name: cat.name,
    description: cat.description || ''
  };
  showModal.value = true;
};

const fetchCategories = async () => {
  try {
    const params: any = {
      page: currentPage.value,
      limit: 10,
    };
    if (searchQuery.value) params.search = searchQuery.value;

    const res = await api.get('/categories', { params });
    if (res.success) {
      categories.value = res.data;
      meta.value = res.meta;
    }
  } catch (error) {
    console.error('Failed to load categories:', error);
  }
};

const changePage = (page: number) => {
  currentPage.value = page;
  fetchCategories();
};

const handleSubmit = async () => {
  try {
    let res;
    if (isEditMode.value && selectedId.value) {
      res = await api.put(`/categories/${selectedId.value}`, form.value);
    } else {
      res = await api.post('/categories', form.value);
    }

    if (res.success) {
      toast.add({
        severity: 'success',
        summary: 'Sukses',
        detail: isEditMode.value ? 'Kategori berhasil diubah' : 'Kategori berhasil ditambahkan',
        life: 3000
      });
      showModal.value = false;
      fetchCategories();
    }
  } catch (error: any) {
    toast.add({
      severity: 'error',
      summary: 'Gagal',
      detail: error.message || 'Gagal memproses data kategori',
      life: 4000
    });
  }
};

const confirmDelete = (cat: any) => {
  confirm.require({
    message: `Apakah Anda yakin ingin menghapus kategori "${cat.name}"?`,
    header: 'Konfirmasi Hapus',
    icon: 'pi pi-exclamation-triangle',
    acceptClass: 'p-button-danger',
    accept: async () => {
      try {
        const res = await api.delete(`/categories/${cat.id}`);
        if (res.success) {
          toast.add({
            severity: 'success',
            summary: 'Sukses',
            detail: 'Kategori berhasil dihapus',
            life: 3000
          });
          fetchCategories();
        }
      } catch (error: any) {
        toast.add({
          severity: 'error',
          summary: 'Gagal',
          detail: error.message || 'Gagal menghapus kategori',
          life: 4000
        });
      }
    }
  });
};

onMounted(() => {
  fetchCategories();
});
</script>
