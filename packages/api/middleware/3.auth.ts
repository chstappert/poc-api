import { defineHandler } from 'nitro'
import { useLogger } from 'evlog/nitro/v3'
import { eq, isNull } from 'drizzle-orm'
import { getDb } from '../db/index'
import { apiKeys, users } from '../db/schema'
import { hashApiKey } from '../utils/apiKey'
import { unauthorized } from '../utils/errors'

const PUBLIC_PATHS = ['/_health', '/docs', '/_openapi']

export default defineHandler(async (event) => {
  // Skip auth for public paths
  if (PUBLIC_PATHS.some((p) => event.path.startsWith(p))) {
    return
  }

  // Only protect /api/* routes
  if (!event.path.startsWith('/api/')) {
    return
  }

  const authHeader = event.req.headers.get('authorization')
  if (!authHeader?.startsWith('Bearer ')) {
    return unauthorized('Missing Authorization header. Use: Bearer <api_key>')
  }

  const rawKey = authHeader.slice(7)
  if (!rawKey) {
    return unauthorized('Empty API key')
  }

  const keyHash = await hashApiKey(rawKey)
  const db = getDb()

  const result = await db
    .select({
      keyId: apiKeys.id,
      keyName: apiKeys.name,
      scopes: apiKeys.scopes,
      revokedAt: apiKeys.revokedAt,
      userId: users.id,
      userEmail: users.email,
      userName: users.name,
    })
    .from(apiKeys)
    .innerJoin(users, eq(apiKeys.userId, users.id))
    .where(eq(apiKeys.keyHash, keyHash))
    .limit(1)

  if (result.length === 0) {
    return unauthorized('Invalid API key')
  }

  const row = result[0]

  if (row.revokedAt) {
    return unauthorized('API key has been revoked')
  }

  // Update last_used_at (fire and forget)
  event.waitUntil?.(
    db
      .update(apiKeys)
      .set({ lastUsedAt: new Date() })
      .where(eq(apiKeys.id, row.keyId)),
  )

  // Attach auth context
  event.context.user = {
    id: row.userId,
    email: row.userEmail,
    name: row.userName,
  }
  event.context.apiKey = {
    id: row.keyId,
    name: row.keyName,
    scopes: row.scopes,
  }

  // Enrich evlog wide event with auth context
  const log = useLogger(event)
  log.set({ user: { id: row.userId, email: row.userEmail } })
  log.set({ apiKey: { id: row.keyId, name: row.keyName } })
})
