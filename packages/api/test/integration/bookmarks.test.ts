import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { api } from './helpers'

let createdId: string

describe('Bookmarks CRUD', () => {
  afterAll(async () => {
    // Clean up any test bookmarks
    if (createdId) {
      await api('DELETE', `/api/v1/bookmarks/${createdId}`)
    }
  })

  it('POST creates a bookmark and returns 201', async () => {
    const { status, data } = await api('POST', '/api/v1/bookmarks', {
      url: 'https://vitest.dev',
      title: 'Vitest - Testing Framework',
      description: 'Next-gen testing',
      tags: ['testing', 'vitest'],
    })

    expect(status).toBe(201)
    const bookmark = (data as any).data
    expect(bookmark.url).toBe('https://vitest.dev')
    expect(bookmark.title).toBe('Vitest - Testing Framework')
    expect(bookmark.tags).toEqual(['testing', 'vitest'])
    createdId = bookmark.id
  })

  it('GET retrieves a bookmark by id', async () => {
    const { status, data } = await api('GET', `/api/v1/bookmarks/${createdId}`)
    expect(status).toBe(200)
    expect((data as any).data.id).toBe(createdId)
    expect((data as any).data.url).toBe('https://vitest.dev')
  })

  it('PUT updates a bookmark', async () => {
    const { status, data } = await api('PUT', `/api/v1/bookmarks/${createdId}`, {
      title: 'Updated Title',
      tags: ['testing', 'vitest', 'updated'],
    })

    expect(status).toBe(200)
    const bookmark = (data as any).data
    expect(bookmark.title).toBe('Updated Title')
    expect(bookmark.tags).toContain('updated')
  })

  it('GET list returns paginated results', async () => {
    const { status, data } = await api('GET', '/api/v1/bookmarks?perPage=2')
    expect(status).toBe(200)
    expect((data as any).meta.perPage).toBe(2)
    expect(Array.isArray((data as any).data)).toBe(true)
  })

  it('GET list filters by tag', async () => {
    const { status, data } = await api('GET', '/api/v1/bookmarks?tag=vitest')
    expect(status).toBe(200)
    const bookmarks = (data as any).data as any[]
    expect(bookmarks.length).toBeGreaterThanOrEqual(1)
    expect(bookmarks.every((b: any) => b.tags.includes('vitest'))).toBe(true)
  })

  it('DELETE removes a bookmark and returns 204', async () => {
    const { status } = await api('DELETE', `/api/v1/bookmarks/${createdId}`)
    expect(status).toBe(204)

    // Verify it's gone
    const { status: getStatus } = await api('GET', `/api/v1/bookmarks/${createdId}`)
    expect(getStatus).toBe(404)
    createdId = '' // prevent afterAll cleanup
  })

  it('POST rejects invalid input with 400', async () => {
    const { status, data } = await api('POST', '/api/v1/bookmarks', {
      url: 'not-a-url',
      title: '',
    })
    expect(status).toBe(400)
    expect((data as any).error.code).toBe('BAD_REQUEST')
  })

  it('GET returns 404 for nonexistent bookmark', async () => {
    const { status } = await api('GET', '/api/v1/bookmarks/00000000-0000-0000-0000-000000000000')
    expect(status).toBe(404)
  })
})
