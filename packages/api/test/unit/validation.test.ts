import { describe, it, expect } from 'vitest'
import {
  createBookmarkSchema,
  updateBookmarkSchema,
  createTagSchema,
  paginationSchema,
  bookmarkQuerySchema,
  parseBody,
} from '../../utils/validation'

describe('createBookmarkSchema', () => {
  it('accepts valid bookmark with all fields', () => {
    const result = createBookmarkSchema.safeParse({
      url: 'https://example.com',
      title: 'Example',
      description: 'A description',
      tags: ['tag1', 'tag2'],
    })
    expect(result.success).toBe(true)
  })

  it('accepts minimal valid bookmark', () => {
    const result = createBookmarkSchema.safeParse({
      url: 'https://example.com',
      title: 'Example',
    })
    expect(result.success).toBe(true)
  })

  it('rejects missing url', () => {
    const result = createBookmarkSchema.safeParse({ title: 'Example' })
    expect(result.success).toBe(false)
  })

  it('rejects invalid url', () => {
    const result = createBookmarkSchema.safeParse({ url: 'not-a-url', title: 'X' })
    expect(result.success).toBe(false)
  })

  it('rejects empty title', () => {
    const result = createBookmarkSchema.safeParse({ url: 'https://x.com', title: '' })
    expect(result.success).toBe(false)
  })

  it('rejects too many tags (>20)', () => {
    const tags = Array.from({ length: 21 }, (_, i) => `tag${i}`)
    const result = createBookmarkSchema.safeParse({
      url: 'https://x.com',
      title: 'X',
      tags,
    })
    expect(result.success).toBe(false)
  })
})

describe('updateBookmarkSchema', () => {
  it('accepts partial update with only title', () => {
    const result = updateBookmarkSchema.safeParse({ title: 'New title' })
    expect(result.success).toBe(true)
  })

  it('accepts empty object', () => {
    const result = updateBookmarkSchema.safeParse({})
    expect(result.success).toBe(true)
  })

  it('accepts nullable description', () => {
    const result = updateBookmarkSchema.safeParse({ description: null })
    expect(result.success).toBe(true)
  })
})

describe('createTagSchema', () => {
  it('accepts valid tag name', () => {
    const result = createTagSchema.safeParse({ name: 'typescript' })
    expect(result.success).toBe(true)
  })

  it('rejects empty name', () => {
    const result = createTagSchema.safeParse({ name: '' })
    expect(result.success).toBe(false)
  })

  it('rejects name over 100 chars', () => {
    const result = createTagSchema.safeParse({ name: 'a'.repeat(101) })
    expect(result.success).toBe(false)
  })
})

describe('paginationSchema', () => {
  it('provides defaults for empty input', () => {
    const result = paginationSchema.parse({})
    expect(result).toEqual({ page: 1, perPage: 20 })
  })

  it('coerces string numbers', () => {
    const result = paginationSchema.parse({ page: '3', perPage: '50' })
    expect(result).toEqual({ page: 3, perPage: 50 })
  })

  it('rejects page below 1', () => {
    const result = paginationSchema.safeParse({ page: 0 })
    expect(result.success).toBe(false)
  })

  it('rejects perPage above 100', () => {
    const result = paginationSchema.safeParse({ perPage: 101 })
    expect(result.success).toBe(false)
  })
})

describe('bookmarkQuerySchema', () => {
  it('accepts tag filter', () => {
    const result = bookmarkQuerySchema.parse({ tag: 'typescript' })
    expect(result.tag).toBe('typescript')
    expect(result.page).toBe(1)
  })

  it('accepts search parameter', () => {
    const result = bookmarkQuerySchema.parse({ search: 'example' })
    expect(result.search).toBe('example')
  })
})

describe('parseBody', () => {
  it('returns data on valid input', () => {
    const result = parseBody(createTagSchema, { name: 'valid' })
    expect('data' in result).toBe(true)
    if ('data' in result) {
      expect(result.data.name).toBe('valid')
    }
  })

  it('returns error on invalid input', () => {
    const result = parseBody(createTagSchema, { name: '' })
    expect('error' in result).toBe(true)
  })
})
