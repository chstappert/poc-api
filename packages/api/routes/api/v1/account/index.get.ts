import { defineHandler } from 'nitro'

export default defineHandler((event) => {
  return {
    user: event.context.user,
  }
})
