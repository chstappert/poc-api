import { defineHandler } from 'nitro'
import { getDb } from '../../../../db/index'
import { apiKeys } from '../../../../db/schema'
import { generateApiKey, hashApiKey, getKeyPrefix } from '../../../../utils/apiKey'
import { badRequest } from '../../../../utils/errors'

export default defineHandler(async (event) => {
  const body = await event.req.json().catch(() => null)

  if (!body?.name || typeof body.name !== 'string' || body.name.trim().length === 0) {
    return badRequest('Field "name" is required')
  }

  const scopes = Array.isArray(body.scopes) ? body.scopes : ['read', 'write']

  const rawKey = generateApiKey()
  const keyHash = await hashApiKey(rawKey)
  const keyPrefix = getKeyPrefix(rawKey)

  const db = getDb()
  const [created] = await db
    .insert(apiKeys)
    .values({
      userId: event.context.user.id,
      keyHash,
      keyPrefix,
      name: body.name.trim(),
      scopes,
    })
    .returning({
      id: apiKeys.id,
      name: apiKeys.name,
      keyPrefix: apiKeys.keyPrefix,
      scopes: apiKeys.scopes,
      createdAt: apiKeys.createdAt,
    })

  return new Response(
    JSON.stringify({
      data: {
        ...created,
        key: rawKey, // Only returned once
      },
    }),
    { status: 201, headers: { 'Content-Type': 'application/json' } },
  )
})
