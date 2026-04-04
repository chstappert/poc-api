export default defineNuxtConfig({
  modules: ['@nuxt/ui'],

  devtools: { enabled: true },

  runtimeConfig: {
    public: {
      apiBase: 'http://localhost:3201',
    },
  },

  compatibilityDate: '2025-04-01',
})
