import { defineHandler } from 'nitro'
import { tooManyRequests } from '../utils/errors'

interface SlidingWindow {
  timestamps: number[]
}

const windows = new Map<string, SlidingWindow>()
const WINDOW_MS = 60_000 // 1 minute
const DEFAULT_MAX = 100

export default defineHandler((event) => {
  // Only rate-limit API routes
  if (!event.path.startsWith('/api/')) {
    return
  }

  const keyId = event.context.apiKey?.id
  if (!keyId) {
    return // No auth context = already rejected by auth middleware
  }

  const now = Date.now()
  const max = Number(process.env.RATE_LIMIT_MAX) || DEFAULT_MAX

  let window = windows.get(keyId)
  if (!window) {
    window = { timestamps: [] }
    windows.set(keyId, window)
  }

  // Remove expired timestamps
  window.timestamps = window.timestamps.filter((t) => t > now - WINDOW_MS)

  if (window.timestamps.length >= max) {
    const oldestInWindow = window.timestamps[0]
    const retryAfter = Math.ceil((oldestInWindow + WINDOW_MS - now) / 1000)
    return tooManyRequests(retryAfter)
  }

  window.timestamps.push(now)

  // Add rate limit headers
  event.res.headers.set('X-RateLimit-Limit', String(max))
  event.res.headers.set('X-RateLimit-Remaining', String(max - window.timestamps.length))
  event.res.headers.set('X-RateLimit-Reset', String(Math.ceil((now + WINDOW_MS) / 1000)))
})

// Clean up stale entries every 5 minutes
setInterval(
  () => {
    const now = Date.now()
    for (const [key, window] of windows) {
      window.timestamps = window.timestamps.filter((t) => t > now - WINDOW_MS)
      if (window.timestamps.length === 0) {
        windows.delete(key)
      }
    }
  },
  5 * 60_000,
).unref()
