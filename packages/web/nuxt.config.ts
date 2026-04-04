export default defineNuxtConfig({
  modules: ['@nuxt/ui'],

  css: ['~/assets/css/main.css'],

  devtools: { enabled: true },

  runtimeConfig: {
    public: {
      apiBase: 'http://localhost:3200',
    },
  },

  compatibilityDate: '2025-04-01',
})
