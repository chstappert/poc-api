import { defineHandler } from 'nitro'

export default defineHandler((event) => {
  const start = Date.now()
  const method = event.req.method
  const path = event.path

  // Log after response by hooking into the response event
  event.waitUntil?.(
    Promise.resolve().then(() => {
      const duration = Date.now() - start
      console.log(`${method} ${path} — ${duration}ms`)
    }),
  )
})
