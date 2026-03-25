import { webcrypto } from 'node:crypto'

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
const KEY_LENGTH = 48
const PREFIX = 'bm_'

export function generateApiKey(): string {
  const bytes = new Uint8Array(KEY_LENGTH)
  webcrypto.getRandomValues(bytes)
  const key = Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join('')
  return `${PREFIX}${key}`
}

export async function hashApiKey(key: string): Promise<string> {
  const encoded = new TextEncoder().encode(key)
  const hashBuffer = await webcrypto.subtle.digest('SHA-256', encoded)
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('')
}

export function getKeyPrefix(key: string): string {
  return key.slice(0, 11) // "bm_" + first 8 chars
}
