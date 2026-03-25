import { defineHandler } from 'nitro'
import { and, eq } from 'drizzle-orm'
import { getDb } from '../../../../../db/index'
import { apiKeys } from '../../../../../db/schema'
import { notFound } from '../../../../../utils/errors'

export default defineHandler(async (event) => {
  const keyId = event.context.params?.id
  if (!keyId) {
    return notFound('API key not found')
  }

  const db = getDb()
  const userId = event.context.user.id

  const [revoked] = await db
    .update(apiKeys)
    .set({ revokedAt: new Date() })
    .where(and(eq(apiKeys.id, keyId), eq(apiKeys.userId, userId)))
    .returning({ id: apiKeys.id })

  if (!revoked) {
    return notFound('API key not found')
  }

  return { data: { id: revoked.id, revoked: true } }
})
