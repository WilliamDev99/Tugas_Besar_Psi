<template>
  <div class="min-h-[100dvh] flex items-center justify-center bg-slate-900 relative overflow-hidden font-sans">
    <!-- Premium radial background blur effects -->
    <div class="absolute top-[-20%] left-[-20%] w-[60%] h-[60%] rounded-full bg-emerald-500/10 blur-[150px] pointer-events-none"></div>
    <div class="absolute bottom-[-20%] right-[-20%] w-[60%] h-[60%] rounded-full bg-teal-500/10 blur-[150px] pointer-events-none"></div>
    
    <div class="w-full max-w-md p-4 relative z-10">
      <slot />
    </div>
  </div>
</template>
