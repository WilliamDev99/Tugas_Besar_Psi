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
          placeholder="Cari supplier (Nama, Telepon, Alamat)..." 
          class="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all text-sm shadow-sm"
        />
      </div>

      <!-- Add Button -->
      <button @click="openCreateModal" class="btn-primary">
        <i class="pi pi-plus text-xs"></i>
        <span>Tambah Supplier</span>
      </button>
    </div>

    <!-- Suppliers Table -->
    <div class="bezel-outer bg-slate-100/50 p-1.5 rounded-3xl">
      <div class="bg-white border border-slate-100 rounded-[calc(2rem-0.5rem)] shadow-sm overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse text-sm">
            <thead>
              <tr class="bg-slate-50/70 border-b border-slate-100 text-slate-400 font-display font-semibold text-xs uppercase">
                <th class="px-6 py-4">Nama Supplier</th>
                <th class="px-6 py-4">No. Telepon</th>
                <th class="px-6 py-4">Email</th>
                <th class="px-6 py-4">Alamat</th>
                <th class="px-6 py-4 text-center">Produk Disuplai</th>
                <th class="px-6 py-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-50">
              <tr v-for="sup in suppliers" :key="sup.id" class="text-slate-600 hover:bg-slate-50/30 transition-colors">
                <td class="px-6 py-4 font-bold text-slate-800 font-display">
                  {{ sup.name }}
                </td>
                <td class="px-6 py-4 text-slate-500">
                  {{ sup.phone || '-' }}
                </td>
                <td class="px-6 py-4 text-slate-500">
                  {{ sup.email || '-' }}
                </td>
                <td class="px-6 py-4 text-slate-500 truncate max-w-[200px]">
                  {{ sup.address || '-' }}
                </td>
                <td class="px-6 py-4 text-center font-semibold text-slate-700">
                  {{ sup.productsCount || 0 }} Produk
                </td>
                <td class="px-6 py-4 text-right">
                  <div class="flex justify-end gap-2">
                    <button @click="openEditModal(sup)" class="p-2 text-slate-500 hover:text-emerald-500 hover:bg-emerald-50 rounded-xl transition-colors">
                      <i class="pi pi-pencil"></i>
                    </button>
                    <button @click="confirmDelete(sup)" class="p-2 text-slate-500 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-colors">
                      <i class="pi pi-trash"></i>
                    </button>
                  </div>
                </td>
              </tr>
              <tr v-if="suppliers.length === 0">
                <td colspan="6" class="px-6 py-8 text-center text-slate-400">
                  Tidak ada supplier yang ditemukan.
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

    <!-- Supplier CRUD Dialog -->
    <div v-if="showModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div class="w-full max-w-md bezel-outer bg-slate-100/50 p-2 rounded-[2.5rem]">
        <div class="bg-white border border-slate-100 rounded-[calc(2.5rem-0.5rem)] p-6 shadow-2xl space-y-6">
          <div class="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 class="text-lg font-bold font-display text-slate-800">{{ isEditMode ? 'Edit Supplier' : 'Tambah Supplier Baru' }}</h3>
            <button @click="showModal = false" class="text-slate-400 hover:text-slate-600 transition-colors"><i class="pi pi-times"></i></button>
          </div>

          <form @submit.prevent="handleSubmit" class="space-y-4">
            <div>
              <label class="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 font-display">Nama Supplier</label>
              <input v-model="form.name" type="text" required placeholder="Contoh: PT Unilever Indonesia" class="input-premium py-2.5 text-sm" />
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 font-display">No. Telepon</label>
              <input v-model="form.phone" type="text" placeholder="Contoh: 0812345678" class="input-premium py-2.5 text-sm" />
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 font-display">Email</label>
              <input v-model="form.email" type="email" placeholder="Contoh: supply@unilever.co.id" class="input-premium py-2.5 text-sm" />
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 font-display">Alamat Lengkap</label>
              <textarea v-model="form.address" rows="3" placeholder="Alamat kantor / gudang supplier..." class="input-premium py-2 text-sm resize-none"></textarea>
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
const suppliers = ref<any[]>([]);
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
    fetchSuppliers();
  }, 400);
};

// CRUD Modal States
const showModal = ref(false);
const isEditMode = ref(false);
const selectedId = ref<number | null>(null);

const form = ref({
  name: '',
  phone: '',
  email: '',
  address: ''
});

const openCreateModal = () => {
  isEditMode.value = false;
  selectedId.value = null;
  form.value = {
    name: '',
    phone: '',
    email: '',
    address: ''
  };
  showModal.value = true;
};

const openEditModal = (sup: any) => {
  isEditMode.value = true;
  selectedId.value = sup.id;
  form.value = {
    name: sup.name,
    phone: sup.phone || '',
    email: sup.email || '',
    address: sup.address || ''
  };
  showModal.value = true;
};

const fetchSuppliers = async () => {
  try {
    const params: any = {
      page: currentPage.value,
      limit: 10,
    };
    if (searchQuery.value) params.search = searchQuery.value;

    const res = await api.get('/suppliers', { params });
    if (res.success) {
      suppliers.value = res.data;
      meta.value = res.meta;
    }
  } catch (error) {
    console.error('Failed to load suppliers:', error);
  }
};

const changePage = (page: number) => {
  currentPage.value = page;
  fetchSuppliers();
};

const handleSubmit = async () => {
  try {
    let res;
    if (isEditMode.value && selectedId.value) {
      res = await api.put(`/suppliers/${selectedId.value}`, form.value);
    } else {
      res = await api.post('/suppliers', form.value);
    }

    if (res.success) {
      toast.add({
        severity: 'success',
        summary: 'Sukses',
        detail: isEditMode.value ? 'Supplier berhasil diubah' : 'Supplier berhasil ditambahkan',
        life: 3000
      });
      showModal.value = false;
      fetchSuppliers();
    }
  } catch (error: any) {
    toast.add({
      severity: 'error',
      summary: 'Gagal',
      detail: error.message || 'Gagal memproses data supplier',
      life: 4000
    });
  }
};

const confirmDelete = (sup: any) => {
  confirm.require({
    message: `Apakah Anda yakin ingin menghapus supplier "${sup.name}"?`,
    header: 'Konfirmasi Hapus',
    icon: 'pi pi-exclamation-triangle',
    acceptClass: 'p-button-danger',
    accept: async () => {
      try {
        const res = await api.delete(`/suppliers/${sup.id}`);
        if (res.success) {
          toast.add({
            severity: 'success',
            summary: 'Sukses',
            detail: 'Supplier berhasil dihapus',
            life: 3000
          });
          fetchSuppliers();
        }
      } catch (error: any) {
        toast.add({
          severity: 'error',
          summary: 'Gagal',
          detail: error.message || 'Gagal menghapus supplier',
          life: 4000
        });
      }
    }
  });
};

onMounted(() => {
  fetchSuppliers();
});
</script>
