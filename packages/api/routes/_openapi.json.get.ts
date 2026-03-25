import { defineHandler } from 'nitro'
import { buildOpenAPISpec } from '../openapi'

export default defineHandler((event) => {
  const url = new URL(event.req.url, `http://${event.req.headers.get('host') || 'localhost:3000'}`)
  const serverUrl = `${url.protocol}//${url.host}`
  return buildOpenAPISpec(serverUrl)
})
