// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  ssr: false,
  compatibilityDate: '2026-06-16',
  devtools: { enabled: true },
  experimental: {
    viteEnvironmentApi: true
  },

  modules: [
    '@nuxtjs/tailwindcss',
    '@primevue/nuxt-module',
    '@pinia/nuxt'
  ],

  tailwindcss: {
    configPath: '~/tailwind.config.ts'
  },

  runtimeConfig: {
    public: {
      apiBase: process.env.NUXT_PUBLIC_API_BASE || 'http://localhost:3001/api'
    }
  },

  primevue: {
    options: {
      ripple: true,
      theme: 'none' // We will style PrimeVue with Tailwind custom classes or presets
    }
  },

  app: {
    head: {
      title: 'TOKO HANEUL - Sistem Informasi Penjualan',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: 'Sistem POS dan Informasi Penjualan Toko Premium' }
      ],
      link: [
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&family=DM+Sans:wght@300;400;500;600;700&display=swap' },
        { rel: 'stylesheet', href: 'https://cdn.jsdelivr.net/npm/primeicons@7.0.0/primeicons.css' }
      ]
    }
  },

  css: [
    '~/assets/css/main.css'
  ]
});
