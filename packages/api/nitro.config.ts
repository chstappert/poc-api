import { defineNitroConfig } from 'nitro/config'

export default defineNitroConfig({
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
