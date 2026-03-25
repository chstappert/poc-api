import { describe, it, expect } from 'vitest'
import { generateApiKey, hashApiKey, getKeyPrefix } from '../../utils/apiKey'

describe('generateApiKey', () => {
  it('returns a string starting with bm_ prefix', () => {
    const key = generateApiKey()
    expect(key).toMatch(/^bm_/)
  })

  it('has correct total length (3 prefix + 48 random)', () => {
    const key = generateApiKey()
    expect(key).toHaveLength(51)
  })

  it('uses only alphanumeric characters after prefix', () => {
    const key = generateApiKey()
    const body = key.slice(3)
    expect(body).toMatch(/^[A-Za-z0-9]+$/)
  })

  it('generates unique keys', () => {
    const keys = new Set(Array.from({ length: 50 }, () => generateApiKey()))
    expect(keys.size).toBe(50)
  })
})

describe('hashApiKey', () => {
  it('returns a 64-char hex string (SHA-256)', async () => {
    const hash = await hashApiKey('bm_testkey')
    expect(hash).toMatch(/^[0-9a-f]{64}$/)
  })

  it('produces consistent hashes for same input', async () => {
    const key = 'bm_samekey'
    const h1 = await hashApiKey(key)
    const h2 = await hashApiKey(key)
    expect(h1).toBe(h2)
  })

  it('produces different hashes for different inputs', async () => {
    const h1 = await hashApiKey('bm_key1')
    const h2 = await hashApiKey('bm_key2')
    expect(h1).not.toBe(h2)
  })
})

describe('getKeyPrefix', () => {
  it('returns first 11 characters', () => {
    const key = 'bm_ABCDEFGH1234567890'
    expect(getKeyPrefix(key)).toBe('bm_ABCDEFGH')
  })

  it('handles exact 11-char input', () => {
    expect(getKeyPrefix('bm_12345678')).toBe('bm_12345678')
  })
})
