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
          placeholder="Cari pelanggan (Nama, Telepon, Alamat)..." 
          class="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all text-sm shadow-sm"
        />
      </div>

      <!-- Add Button -->
      <button @click="openCreateModal" class="btn-primary">
        <i class="pi pi-plus text-xs"></i>
        <span>Tambah Pelanggan</span>
      </button>
    </div>

    <!-- Customers Table -->
    <div class="bezel-outer bg-slate-100/50 p-1.5 rounded-3xl">
      <div class="bg-white border border-slate-100 rounded-[calc(2rem-0.5rem)] shadow-sm overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse text-sm">
            <thead>
              <tr class="bg-slate-50/70 border-b border-slate-100 text-slate-400 font-display font-semibold text-xs uppercase">
                <th class="px-6 py-4">Nama Pelanggan</th>
                <th class="px-6 py-4">No. Telepon</th>
                <th class="px-6 py-4">Email</th>
                <th class="px-6 py-4">Alamat</th>
                <th class="px-6 py-4 text-center">Poin Loyalitas</th>
                <th class="px-6 py-4 text-center">Transaksi</th>
                <th class="px-6 py-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-50">
              <tr v-for="cust in customers" :key="cust.id" class="text-slate-600 hover:bg-slate-50/30 transition-colors">
                <td class="px-6 py-4 font-bold text-slate-800 font-display">
                  {{ cust.name }}
                </td>
                <td class="px-6 py-4 text-slate-500">
                  {{ cust.phone || '-' }}
                </td>
                <td class="px-6 py-4 text-slate-500">
                  {{ cust.email || '-' }}
                </td>
                <td class="px-6 py-4 text-slate-500 truncate max-w-[200px]">
                  {{ cust.address || '-' }}
                </td>
                <td class="px-6 py-4 text-center">
                  <span class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-600 border border-emerald-100/50">
                    {{ cust.totalPoints }} Pts
                  </span>
                </td>
                <td class="px-6 py-4 text-center font-semibold text-slate-700">
                  {{ cust.transactionsCount || 0 }} Kali
                </td>
                <td class="px-6 py-4 text-right">
                  <div class="flex justify-end gap-2">
                    <button @click="openEditModal(cust)" class="p-2 text-slate-500 hover:text-emerald-500 hover:bg-emerald-50 rounded-xl transition-colors">
                      <i class="pi pi-pencil"></i>
                    </button>
                    <button @click="confirmDelete(cust)" class="p-2 text-slate-500 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-colors">
                      <i class="pi pi-trash"></i>
                    </button>
                  </div>
                </td>
              </tr>
              <tr v-if="customers.length === 0">
                <td colspan="7" class="px-6 py-8 text-center text-slate-400">
                  Tidak ada pelanggan yang ditemukan.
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

    <!-- Customer CRUD Dialog -->
    <div v-if="showModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div class="w-full max-w-md bezel-outer bg-slate-100/50 p-2 rounded-[2.5rem]">
        <div class="bg-white border border-slate-100 rounded-[calc(2.5rem-0.5rem)] p-6 shadow-2xl space-y-6">
          <div class="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 class="text-lg font-bold font-display text-slate-800">{{ isEditMode ? 'Edit Pelanggan' : 'Tambah Pelanggan Baru' }}</h3>
            <button @click="showModal = false" class="text-slate-400 hover:text-slate-600 transition-colors"><i class="pi pi-times"></i></button>
          </div>

          <form @submit.prevent="handleSubmit" class="space-y-4">
            <div>
              <label class="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 font-display">Nama Pelanggan</label>
              <input v-model="form.name" type="text" required placeholder="Contoh: Budi Santoso" class="input-premium py-2.5 text-sm" />
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 font-display">No. Telepon</label>
              <input v-model="form.phone" type="text" placeholder="Contoh: 0812345678" class="input-premium py-2.5 text-sm" />
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 font-display">Email</label>
              <input v-model="form.email" type="email" placeholder="Contoh: budi@email.com" class="input-premium py-2.5 text-sm" />
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 font-display">Alamat Rumah</label>
              <textarea v-model="form.address" rows="3" placeholder="Alamat rumah..." class="input-premium py-2 text-sm resize-none"></textarea>
            </div>

            <div v-if="isEditMode" class="grid grid-cols-1">
              <div>
                <label class="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 font-display">Poin Loyalitas</label>
                <input v-model="form.totalPoints" type="number" placeholder="0" class="input-premium py-2.5 text-sm" />
              </div>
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
  allowedRoles: ['KASIR']
});

const api = useApi();
const toast = useToast();
const confirm = useConfirm();

// Page States
const customers = ref<any[]>([]);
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
    fetchCustomers();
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
  address: '',
  totalPoints: 0
});

const openCreateModal = () => {
  isEditMode.value = false;
  selectedId.value = null;
  form.value = {
    name: '',
    phone: '',
    email: '',
    address: '',
    totalPoints: 0
  };
  showModal.value = true;
};

const openEditModal = (cust: any) => {
  isEditMode.value = true;
  selectedId.value = cust.id;
  form.value = {
    name: cust.name,
    phone: cust.phone || '',
    email: cust.email || '',
    address: cust.address || '',
    totalPoints: cust.totalPoints
  };
  showModal.value = true;
};

const fetchCustomers = async () => {
  try {
    const params: any = {
      page: currentPage.value,
      limit: 10,
    };
    if (searchQuery.value) params.search = searchQuery.value;

    const res = await api.get('/customers', { params });
    if (res.success) {
      customers.value = res.data;
      meta.value = res.meta;
    }
  } catch (error) {
    console.error('Failed to load customers:', error);
  }
};

const changePage = (page: number) => {
  currentPage.value = page;
  fetchCustomers();
};

const handleSubmit = async () => {
  try {
    let res;
    const body = {
      ...form.value,
      totalPoints: parseInt(form.value.totalPoints.toString())
    };

    if (isEditMode.value && selectedId.value) {
      res = await api.put(`/customers/${selectedId.value}`, body);
    } else {
      res = await api.post('/customers', body);
    }

    if (res.success) {
      toast.add({
        severity: 'success',
        summary: 'Sukses',
        detail: isEditMode.value ? 'Pelanggan berhasil diubah' : 'Pelanggan berhasil ditambahkan',
        life: 3000
      });
      showModal.value = false;
      fetchCustomers();
    }
  } catch (error: any) {
    toast.add({
      severity: 'error',
      summary: 'Gagal',
      detail: error.message || 'Gagal memproses data pelanggan',
      life: 4000
    });
  }
};

const confirmDelete = (cust: any) => {
  confirm.require({
    message: `Apakah Anda yakin ingin menghapus pelanggan "${cust.name}"?`,
    header: 'Konfirmasi Hapus',
    icon: 'pi pi-exclamation-triangle',
    acceptClass: 'p-button-danger',
    accept: async () => {
      try {
        const res = await api.delete(`/customers/${cust.id}`);
        if (res.success) {
          toast.add({
            severity: 'success',
            summary: 'Sukses',
            detail: 'Pelanggan berhasil dihapus',
            life: 3000
          });
          fetchCustomers();
        }
      } catch (error: any) {
        toast.add({
          severity: 'error',
          summary: 'Gagal',
          detail: error.message || 'Gagal menghapus pelanggan',
          life: 4000
        });
      }
    }
  });
};

onMounted(() => {
  fetchCustomers();
});
</script>
