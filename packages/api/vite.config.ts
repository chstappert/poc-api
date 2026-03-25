import { defineConfig } from 'vite'
import { nitro } from 'nitro/vite'
import evlog from 'evlog/nitro/v3'

export default defineConfig({
  plugins: [
    nitro({
      serverDir: '.',
      modules: [
        evlog({
          env: { service: 'poc-api' },
          include: ['/api/**'],
          exclude: ['/api/health'],
        }),
      ],
    }),
  ],
})
