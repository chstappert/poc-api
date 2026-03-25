import { describe, it, expect } from 'vitest'
import {
  createApiError,
  badRequest,
  unauthorized,
  forbidden,
  notFound,
  conflict,
  tooManyRequests,
} from '../../utils/errors'

async function parseResponse(res: Response) {
  return { status: res.status, body: await res.json(), headers: Object.fromEntries(res.headers) }
}

describe('createApiError', () => {
  it('returns a Response with correct status and body', async () => {
    const res = createApiError('TEST', 'Test error', 418)
    const { status, body } = await parseResponse(res)
    expect(status).toBe(418)
    expect(body).toEqual({ error: { code: 'TEST', message: 'Test error' } })
  })

  it('includes details when provided', async () => {
    const res = createApiError('TEST', 'fail', 400, { field: 'url' })
    const { body } = await parseResponse(res)
    expect(body.error.details).toEqual({ field: 'url' })
  })

  it('sets Content-Type header', async () => {
    const res = createApiError('X', 'x', 500)
    expect(res.headers.get('content-type')).toBe('application/json')
  })
})

describe('error factory functions', () => {
  it('badRequest returns 400', async () => {
    const { status, body } = await parseResponse(badRequest('bad'))
    expect(status).toBe(400)
    expect(body.error.code).toBe('BAD_REQUEST')
  })

  it('unauthorized returns 401', async () => {
    const { status, body } = await parseResponse(unauthorized())
    expect(status).toBe(401)
    expect(body.error.code).toBe('UNAUTHORIZED')
  })

  it('forbidden returns 403', async () => {
    const { status } = await parseResponse(forbidden())
    expect(status).toBe(403)
  })

  it('notFound returns 404', async () => {
    const { status, body } = await parseResponse(notFound('gone'))
    expect(status).toBe(404)
    expect(body.error.message).toBe('gone')
  })

  it('conflict returns 409', async () => {
    const { status } = await parseResponse(conflict('exists'))
    expect(status).toBe(409)
  })

  it('tooManyRequests returns 429 with Retry-After', async () => {
    const res = tooManyRequests(30)
    expect(res.status).toBe(429)
    expect(res.headers.get('retry-after')).toBe('30')
  })
})
