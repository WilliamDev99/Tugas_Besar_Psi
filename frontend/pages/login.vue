<template>
  <div class="w-full">
    <!-- Double-bezel outer shell -->
    <div class="bezel-outer !bg-slate-800/40 !border-slate-700/50 rounded-[3rem] p-2 backdrop-blur-3xl shadow-[0_32px_64px_-16px_rgba(0,0,0,0.5)]">
      <!-- Inner core card -->
      <div class="bg-slate-950/90 border border-slate-800/80 rounded-[calc(3rem-0.5rem)] p-10 shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)] relative overflow-hidden">
        
        <!-- Ambient subtle glow -->
        <div class="absolute top-0 left-1/2 -translate-x-1/2 w-full h-1/2 bg-emerald-500/10 blur-[60px] pointer-events-none"></div>

        <!-- Brand/Header -->
        <div class="text-center mb-10 relative z-10">
          <div class="w-16 h-16 rounded-[1.25rem] bg-emerald-500 flex items-center justify-center text-white font-black text-3xl mx-auto mb-6 shadow-[0_8px_24px_rgba(16,185,129,0.3)] font-display">
            T
          </div>
          <h1 class="text-3xl font-black text-white tracking-tight font-display mb-2">Selamat Datang</h1>
          <p class="text-[13px] text-slate-400 font-medium">Masuk ke TOKO HANEUL untuk mengelola transaksi Anda</p>
        </div>

        <!-- Notification messages -->
        <div v-if="errorMsg" class="mb-8 px-5 py-4 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-[13px] font-bold rounded-[1.25rem] flex items-center gap-3 relative z-10">
          <i class="pi pi-exclamation-circle text-rose-500 text-lg"></i>
          <span>{{ errorMsg }}</span>
        </div>

        <!-- Login Form -->
        <form @submit.prevent="handleLogin" class="space-y-6 relative z-10">
          <div>
            <label class="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3 font-display">Email</label>
            <div class="relative group">
              <i class="pi pi-envelope absolute left-5 top-4 text-slate-500 group-focus-within:text-emerald-500 transition-colors"></i>
              <input 
                v-model="email" 
                type="email" 
                required 
                placeholder="nama@tokohaneul.com" 
                class="w-full pl-12 pr-5 py-4 bg-slate-900 border border-slate-800 rounded-[1.25rem] text-white placeholder-slate-600 focus:bg-slate-900/50 focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500/50 outline-none transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] text-[13px] font-bold shadow-[inset_0_2px_4px_rgba(0,0,0,0.2)]"
              />
            </div>
          </div>

          <div>
            <label class="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3 font-display">Kata Sandi</label>
            <div class="relative group">
              <i class="pi pi-lock absolute left-5 top-4 text-slate-500 group-focus-within:text-emerald-500 transition-colors"></i>
              <input 
                v-model="password" 
                type="password" 
                required 
                placeholder="••••••••" 
                class="w-full pl-12 pr-5 py-4 bg-slate-900 border border-slate-800 rounded-[1.25rem] text-white placeholder-slate-600 focus:bg-slate-900/50 focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500/50 outline-none transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] text-[13px] font-bold shadow-[inset_0_2px_4px_rgba(0,0,0,0.2)]"
              />
            </div>
          </div>

          <button 
            type="submit" 
            :disabled="isLoading"
            class="w-full !py-4 btn-primary !bg-emerald-500 !shadow-[0_8px_24px_rgba(16,185,129,0.3)] mt-8"
          >
            <i v-if="isLoading" class="pi pi-spin pi-spinner text-sm"></i>
            <span>{{ isLoading ? 'Memproses...' : 'Masuk Sekarang' }}</span>
          </button>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useAuth } from '~/composables/useAuth';

definePageMeta({
  layout: 'auth'
});

const email = ref('');
const password = ref('');
const isLoading = ref(false);
const errorMsg = ref('');

const { login } = useAuth();

const handleLogin = async () => {
  isLoading.value = true;
  errorMsg.value = '';

  const res = await login({ email: email.value, password: password.value });

  if (res.success) {
    navigateTo('/dashboard');
  } else {
    errorMsg.value = res.message || 'Email atau kata sandi salah.';
    isLoading.value = false;
  }
};
</script>
