import { defineHandler } from 'nitro'
import { eq, isNull } from 'drizzle-orm'
import { getDb } from '../../../../db/index'
import { apiKeys } from '../../../../db/schema'

export default defineHandler(async (event) => {
  const db = getDb()
  const userId = event.context.user.id

  const keys = await db
    .select({
      id: apiKeys.id,
      name: apiKeys.name,
      keyPrefix: apiKeys.keyPrefix,
      scopes: apiKeys.scopes,
      lastUsedAt: apiKeys.lastUsedAt,
      createdAt: apiKeys.createdAt,
      revokedAt: apiKeys.revokedAt,
    })
    .from(apiKeys)
    .where(eq(apiKeys.userId, userId))
    .orderBy(apiKeys.createdAt)

  return { data: keys }
})
