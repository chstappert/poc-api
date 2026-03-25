import { describe, it, expect, afterAll } from 'vitest'
import { api } from './helpers'

let createdTagId: string

describe('Tags CRUD', () => {
  afterAll(async () => {
    if (createdTagId) {
      await api('DELETE', `/api/v1/tags/${createdTagId}`)
    }
  })

  it('POST creates a tag and returns 201', async () => {
    const name = `test-tag-${Date.now()}`
    const { status, data } = await api('POST', '/api/v1/tags', { name })

    expect(status).toBe(201)
    const tag = (data as any).data
    expect(tag.name).toBe(name)
    createdTagId = tag.id
  })

  it('POST returns 409 for duplicate tag', async () => {
    // Creating the same tag again should fail
    const { data: existing } = await api('GET', '/api/v1/tags')
    const existingName = (existing as any).data[0]?.name
    if (!existingName) return

    const { status } = await api('POST', '/api/v1/tags', { name: existingName })
    expect(status).toBe(409)
  })

  it('GET lists tags with bookmark counts', async () => {
    const { status, data } = await api('GET', '/api/v1/tags')

    expect(status).toBe(200)
    const tags = (data as any).data as any[]
    expect(Array.isArray(tags)).toBe(true)
    if (tags.length > 0) {
      expect(tags[0]).toHaveProperty('bookmarkCount')
      expect(tags[0]).toHaveProperty('name')
    }
  })

  it('DELETE removes a tag', async () => {
    const { status } = await api('DELETE', `/api/v1/tags/${createdTagId}`)
    expect(status).toBe(204)
    createdTagId = '' // prevent afterAll cleanup
  })
})
