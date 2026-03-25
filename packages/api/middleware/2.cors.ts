import { defineHandler } from 'nitro'

export default defineHandler((event) => {
  const origin = event.req.headers.get('origin') ?? '*'

  event.res.headers.set('Access-Control-Allow-Origin', origin)
  event.res.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
  event.res.headers.set('Access-Control-Allow-Headers', 'Authorization, Content-Type')
  event.res.headers.set('Access-Control-Max-Age', '86400')

  if (event.req.method === 'OPTIONS') {
    return new Response(null, { status: 204 })
  }
})
