import { describe, it, expect } from 'vitest'
import { api, apiNoAuth } from './helpers'

describe('Auth Middleware', () => {
  it('rejects unauthenticated requests with 401', async () => {
    const { status, data } = await apiNoAuth('GET', '/api/v1/bookmarks')
    expect(status).toBe(401)
    expect((data as any).error.code).toBe('UNAUTHORIZED')
  })

  it('rejects invalid API key with 401', async () => {
    const res = await fetch('http://localhost:3000/api/v1/bookmarks', {
      headers: { Authorization: 'Bearer bm_invalidkey' },
    })
    expect(res.status).toBe(401)
  })

  it('allows public routes without auth', async () => {
    const { status } = await apiNoAuth('GET', '/_health')
    expect(status).toBe(200)
  })

  it('returns user context for valid API key', async () => {
    const { status, data } = await api('GET', '/api/v1/account')
    expect(status).toBe(200)
    expect((data as any).user.email).toBe('dev@example.com')
  })
})
