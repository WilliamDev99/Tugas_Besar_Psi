<template>
  <div class="min-h-[100dvh] bg-[#FDFBF7] font-sans flex relative overflow-hidden">
    <!-- Ambient Background Diffusion -->
    <div class="absolute inset-0 z-0 pointer-events-none overflow-hidden">
      <div class="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-emerald-500/5 blur-[120px]"></div>
      <div class="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-500/5 blur-[120px]"></div>
    </div>

    <!-- Floating Pill Sidebar Navigation -->
    <aside 
      class="my-6 ml-6 bg-white/70 backdrop-blur-3xl border border-white/60 shadow-[0_8px_32px_-8px_rgba(0,0,0,0.05)] rounded-[2rem] flex flex-col shrink-0 transition-all duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] relative z-30"
      :class="isCollapsed ? 'w-24' : 'w-72'"
    >
      <!-- Logo section -->
      <div class="h-24 flex items-center px-8 justify-between shrink-0">
        <div class="flex items-center gap-4 transition-opacity duration-300" :class="isCollapsed ? 'opacity-0 absolute' : 'opacity-100'">
          <div class="w-10 h-10 rounded-2xl bg-emerald-500 flex items-center justify-center text-white font-extrabold font-display shadow-[0_4px_12px_rgba(16,185,129,0.3)]">
            T
          </div>
          <span class="font-display font-black text-slate-800 text-xl tracking-tight">TOKO HANEUL</span>
        </div>
        <div class="w-10 h-10 rounded-2xl bg-emerald-500 flex items-center justify-center text-white font-extrabold font-display shadow-[0_4px_12px_rgba(16,185,129,0.3)] transition-opacity duration-300 mx-auto" :class="isCollapsed ? 'opacity-100' : 'opacity-0 absolute'">
          T
        </div>
        <button @click="toggleSidebar" class="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition-colors absolute -right-4 shadow-sm border border-white">
          <i :class="isCollapsed ? 'pi pi-chevron-right' : 'pi pi-chevron-left'" class="text-[10px] font-bold"></i>
        </button>
      </div>

      <!-- Menu Items -->
      <nav class="flex-1 px-4 py-4 space-y-2 overflow-y-auto custom-scrollbar">
        <NuxtLink 
          v-for="item in filteredMenu" 
          :key="item.label" 
          :to="item.to"
          class="flex items-center gap-4 px-4 py-3.5 rounded-[1.25rem] transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] group font-display font-bold text-[13px] relative overflow-hidden"
          :class="route.path === item.to ? 'bg-emerald-500 text-white shadow-[0_4px_16px_rgba(16,185,129,0.25)]' : 'hover:bg-slate-100 text-slate-500 hover:text-slate-800 active:scale-[0.98]'"
        >
          <!-- Inner indicator for active state -->
          <div v-if="route.path === item.to" class="absolute left-0 top-0 bottom-0 w-1 bg-white/30 rounded-r-full"></div>
          
          <i :class="[item.icon, route.path === item.to ? 'text-white' : 'text-slate-400 group-hover:text-emerald-500']" class="text-lg transition-colors duration-300"></i>
          <span v-show="!isCollapsed" class="whitespace-nowrap">{{ item.label }}</span>
        </NuxtLink>
      </nav>

      <!-- User footer -->
      <div class="p-4 m-4 bg-slate-50 border border-slate-100 rounded-[1.5rem] flex items-center gap-3 shrink-0" v-show="!isCollapsed">
        <div class="w-10 h-10 rounded-full bg-white flex items-center justify-center text-emerald-600 font-extrabold text-xs shadow-sm border border-slate-100 shrink-0">
          {{ userInitials }}
        </div>
        <div class="flex-1 min-w-0">
          <p class="text-[13px] font-extrabold text-slate-800 truncate font-display">{{ user?.name }}</p>
          <span class="text-[9px] uppercase font-bold tracking-widest text-emerald-500 font-display block mt-0.5">
            {{ user?.role }}
          </span>
        </div>
        <button @click="handleLogout" class="w-8 h-8 rounded-full bg-white flex items-center justify-center text-slate-400 hover:text-rose-500 hover:shadow-sm border border-slate-100 transition-all duration-300" title="Logout">
          <i class="pi pi-power-off text-xs"></i>
        </button>
      </div>
    </aside>

    <!-- Content area -->
    <div class="flex-1 flex flex-col min-w-0 overflow-x-hidden relative z-10">
      <!-- Top Navigation -->
      <header class="h-28 px-12 flex items-center justify-between shrink-0">
        <div class="flex items-center gap-4">
          <div class="w-1 h-8 bg-emerald-500 rounded-full"></div>
          <h2 class="text-3xl font-black font-display text-slate-800 tracking-tight">{{ activeMenuTitle }}</h2>
        </div>
        <div class="flex items-center gap-6">
          <div class="text-right hidden sm:block">
            <span class="text-[10px] text-slate-400 font-bold uppercase tracking-widest block font-display mb-1">Shift Aktif</span>
            <span class="text-[13px] font-extrabold text-slate-700 font-display">{{ currentDayFormatted }}</span>
          </div>
          <!-- Profile Quick Menu (Compact) -->
          <div class="w-12 h-12 rounded-full bg-white flex items-center justify-center text-slate-600 font-extrabold text-sm border border-slate-200/60 shadow-sm cursor-pointer hover:shadow-md transition-shadow">
            {{ userInitials }}
          </div>
        </div>
      </header>

      <!-- Main body (Macro-whitespace applied) -->
      <main class="flex-1 px-12 pb-12 overflow-y-auto custom-scrollbar">
        <div class="max-w-[1600px] mx-auto h-full">
          <slot />
        </div>
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useAuth } from '~/composables/useAuth';

const route = useRoute();
const { user, logout } = useAuth();

const isCollapsed = ref(false);

const toggleSidebar = () => {
  isCollapsed.value = !isCollapsed.value;
};

const userInitials = computed(() => {
  if (!user.value?.name) return '?';
  return user.value.name.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase();
});

const currentDayFormatted = computed(() => {
  return new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
});

const handleLogout = () => {
  logout();
};

const menuItems = [
  { label: 'Dashboard', icon: 'pi pi-chart-bar', to: '/dashboard', roles: ['ADMIN', 'MANAJER', 'KASIR'] },
  { label: 'POS / Kasir', icon: 'pi pi-shopping-cart', to: '/pos', roles: ['KASIR'] },
  { label: 'Lihat Stok', icon: 'pi pi-box', to: '/products', roles: ['KASIR'] },
  { label: 'Produk', icon: 'pi pi-box', to: '/products', roles: ['ADMIN'] },
  { label: 'Kategori', icon: 'pi pi-tags', to: '/categories', roles: ['ADMIN'] },
  { label: 'Supplier', icon: 'pi pi-truck', to: '/suppliers', roles: ['ADMIN'] },
  { label: 'Pelanggan', icon: 'pi pi-users', to: '/customers', roles: ['KASIR'] },
  { label: 'Pembelian Stok', icon: 'pi pi-download', to: '/purchases', roles: ['ADMIN'] },
  { label: 'Riwayat Transaksi', icon: 'pi pi-history', to: '/transactions', roles: ['KASIR'] },
  { label: 'Laporan Penjualan', icon: 'pi pi-file', to: '/reports/sales', roles: ['MANAJER'] },
  { label: 'Laporan Stok', icon: 'pi pi-file', to: '/reports/stock', roles: ['ADMIN', 'MANAJER'] },
  { label: 'Laporan Laba Rugi', icon: 'pi pi-percentage', to: '/reports/profit-loss', roles: ['MANAJER'] },
  { label: 'Kelola User', icon: 'pi pi-user-edit', to: '/users', roles: ['ADMIN'] },
];

const filteredMenu = computed(() => {
  if (!user.value) return [];
  return menuItems.filter((item) => item.roles.includes(user.value!.role));
});

const activeMenuTitle = computed(() => {
  const active = menuItems.find((item) => item.to === route.path);
  return active ? active.label : 'TOKO HANEUL';
});
</script>

<style scoped>
.custom-scrollbar::-webkit-scrollbar {
  width: 4px;
}
.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background: rgba(203, 213, 225, 0.5);
  border-radius: 10px;
}
.custom-scrollbar:hover::-webkit-scrollbar-thumb {
  background: rgba(148, 163, 184, 0.5);
}
</style>
