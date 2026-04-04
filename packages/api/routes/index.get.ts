import { defineHandler } from 'nitro'

export default defineHandler((event) => {
  event.res.headers.set('Location', '/docs')
  event.res.status = 302
  return ''
})
