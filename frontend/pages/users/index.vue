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
          placeholder="Cari user (Nama atau Email)..." 
          class="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all text-sm shadow-sm"
        />
      </div>

      <!-- Add Button -->
      <button @click="openCreateModal" class="btn-primary">
        <i class="pi pi-plus text-xs"></i>
        <span>Tambah User / Staff</span>
      </button>
    </div>

    <!-- Users Table -->
    <div class="bezel-outer bg-slate-100/50 p-1.5 rounded-3xl">
      <div class="bg-white border border-slate-100 rounded-[calc(2rem-0.5rem)] shadow-sm overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse text-sm">
            <thead>
              <tr class="bg-slate-50/70 border-b border-slate-100 text-slate-400 font-display font-semibold text-xs uppercase">
                <th class="px-6 py-4">Nama Lengkap</th>
                <th class="px-6 py-4">Email</th>
                <th class="px-6 py-4">Role</th>
                <th class="px-6 py-4 text-center">Status Keaktifan</th>
                <th class="px-6 py-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-50">
              <tr v-for="u in users" :key="u.id" class="text-slate-600 hover:bg-slate-50/30 transition-colors">
                <td class="px-6 py-4 font-bold text-slate-800 font-display">
                  {{ u.name }}
                </td>
                <td class="px-6 py-4 text-slate-500">
                  {{ u.email }}
                </td>
                <td class="px-6 py-4">
                  <span class="px-2.5 py-0.5 rounded-lg text-[10px] font-bold uppercase tracking-wider" 
                        :class="u.role === 'ADMIN' ? 'bg-rose-50 text-rose-600' : u.role === 'MANAJER' ? 'bg-amber-50 text-amber-600' : 'bg-indigo-50 text-indigo-600'">
                    {{ u.role }}
                  </span>
                </td>
                <td class="px-6 py-4 text-center">
                  <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider" 
                        :class="u.isActive ? 'bg-emerald-50 text-emerald-600 border border-emerald-100/50' : 'bg-slate-100 text-slate-400'">
                    {{ u.isActive ? 'Aktif' : 'Nonaktif' }}
                  </span>
                </td>
                <td class="px-6 py-4 text-right">
                  <div class="flex justify-end gap-2" v-if="u.id !== authStore.user?.id">
                    <button @click="openEditModal(u)" class="p-2 text-slate-500 hover:text-emerald-500 hover:bg-emerald-50 rounded-xl transition-colors">
                      <i class="pi pi-pencil"></i>
                    </button>
                    <button @click="confirmDelete(u)" class="p-2 text-slate-500 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-colors">
                      <i class="pi pi-trash"></i>
                    </button>
                  </div>
                  <span v-else class="text-xs text-slate-400 font-medium italic pr-4">Akun Anda</span>
                </td>
              </tr>
              <tr v-if="users.length === 0">
                <td colspan="5" class="px-6 py-8 text-center text-slate-400">
                  Tidak ada user yang ditemukan.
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

    <!-- User CRUD Dialog -->
    <div v-if="showModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div class="w-full max-w-md bezel-outer bg-slate-100/50 p-2 rounded-[2.5rem]">
        <div class="bg-white border border-slate-100 rounded-[calc(2.5rem-0.5rem)] p-6 shadow-2xl space-y-6">
          <div class="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 class="text-lg font-bold font-display text-slate-800">{{ isEditMode ? 'Edit User / Staff' : 'Tambah User / Staff Baru' }}</h3>
            <button @click="showModal = false" class="text-slate-400 hover:text-slate-600 transition-colors"><i class="pi pi-times"></i></button>
          </div>

          <form @submit.prevent="handleSubmit" class="space-y-4">
            <div>
              <label class="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 font-display">Nama Lengkap</label>
              <input v-model="form.name" type="text" required placeholder="Contoh: Ahmad Kasir" class="input-premium py-2.5 text-sm" />
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 font-display">Email</label>
              <input v-model="form.email" type="email" required placeholder="Contoh: ahmad@tokohaneul.com" class="input-premium py-2.5 text-sm" />
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 font-display">
                {{ isEditMode ? 'Kata Sandi Baru (Kosongkan jika tidak diganti)' : 'Kata Sandi' }}
              </label>
              <input v-model="form.password" type="password" :required="!isEditMode" placeholder="••••••••" class="input-premium py-2.5 text-sm" />
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 font-display">Hak Akses / Role</label>
              <select v-model="form.role" required class="input-premium py-2.5 text-sm text-slate-600">
                <option value="KASIR">Kasir (Transaksi & POS)</option>
                <option value="MANAJER">Manajer (Stok, Produk & Laporan)</option>
                <option value="ADMIN">Admin (Akses Penuh + Kelola User)</option>
              </select>
            </div>

            <!-- Status Checkbox -->
            <div class="flex items-center gap-2">
              <input v-model="form.isActive" type="checkbox" id="isActive" class="w-4 h-4 text-emerald-500 border-slate-300 rounded focus:ring-emerald-500" />
              <label for="isActive" class="text-xs font-semibold text-slate-600 select-none">User Aktif (Dapat masuk ke aplikasi)</label>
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
import { useAuthStore } from '~/stores/auth';
import { useToast } from 'primevue/usetoast';
import { useConfirm } from 'primevue/useconfirm';

definePageMeta({
  middleware: ['role'],
  allowedRoles: ['ADMIN']
});

const api = useApi();
const authStore = useAuthStore();
const toast = useToast();
const confirm = useConfirm();

// Page States
const users = ref<any[]>([]);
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
    fetchUsers();
  }, 400);
};

// CRUD Modal States
const showModal = ref(false);
const isEditMode = ref(false);
const selectedId = ref<number | null>(null);

const form = ref({
  name: '',
  email: '',
  password: '',
  role: 'KASIR',
  isActive: true
});

const openCreateModal = () => {
  isEditMode.value = false;
  selectedId.value = null;
  form.value = {
    name: '',
    email: '',
    password: '',
    role: 'KASIR',
    isActive: true
  };
  showModal.value = true;
};

const openEditModal = (u: any) => {
  isEditMode.value = true;
  selectedId.value = u.id;
  form.value = {
    name: u.name,
    email: u.email,
    password: '',
    role: u.role,
    isActive: u.isActive
  };
  showModal.value = true;
};

const fetchUsers = async () => {
  try {
    const params: any = {
      page: currentPage.value,
      limit: 10,
    };
    if (searchQuery.value) params.search = searchQuery.value;

    const res = await api.get('/users', { params });
    if (res.success) {
      users.value = res.data;
      meta.value = res.meta;
    }
  } catch (error) {
    console.error('Failed to load users:', error);
  }
};

const changePage = (page: number) => {
  currentPage.value = page;
  fetchUsers();
};

const handleSubmit = async () => {
  try {
    let res;
    
    // Construct body (exclude password if empty in edit mode)
    const body: any = {
      name: form.value.name,
      email: form.value.email,
      role: form.value.role,
      isActive: form.value.isActive
    };
    if (form.value.password) {
      body.password = form.value.password;
    }

    if (isEditMode.value && selectedId.value) {
      res = await api.put(`/users/${selectedId.value}`, body);
    } else {
      res = await api.post('/users', body);
    }

    if (res.success) {
      toast.add({
        severity: 'success',
        summary: 'Sukses',
        detail: isEditMode.value ? 'User berhasil diubah' : 'User berhasil ditambahkan',
        life: 3000
      });
      showModal.value = false;
      fetchUsers();
    }
  } catch (error: any) {
    toast.add({
      severity: 'error',
      summary: 'Gagal',
      detail: error.message || 'Gagal memproses data user',
      life: 4000
    });
  }
};

const confirmDelete = (u: any) => {
  confirm.require({
    message: `Apakah Anda yakin ingin menghapus user "${u.name}"? Akses user ini ke aplikasi akan terhapus selamanya.`,
    header: 'Konfirmasi Hapus',
    icon: 'pi pi-user-minus',
    acceptClass: 'p-button-danger',
    accept: async () => {
      try {
        const res = await api.delete(`/users/${u.id}`);
        if (res.success) {
          toast.add({
            severity: 'success',
            summary: 'Sukses',
            detail: 'User berhasil dihapus',
            life: 3000
          });
          fetchUsers();
        }
      } catch (error: any) {
        toast.add({
          severity: 'error',
          summary: 'Gagal',
          detail: error.message || 'Gagal menghapus user',
          life: 4000
        });
      }
    }
  });
};

onMounted(() => {
  fetchUsers();
});
</script>
