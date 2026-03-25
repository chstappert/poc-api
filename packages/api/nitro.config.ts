import { defineNitroConfig } from 'nitro/config'

export default defineNitroConfig({
  // evlog module is registered in vite.config.ts (required for dev mode)

  runtimeConfig: {
    databaseUrl: '',
    apiSecret: '',
    rateLimitMax: 100,
  },

  routeRules: {
    '/api/**': {
      cors: true,
      headers: {
        'X-API-Version': '1',
      },
    },
  },
})
