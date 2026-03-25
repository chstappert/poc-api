import { defineHandler } from 'nitro'
import { getDb } from '../../../../db/index'
import { tags } from '../../../../db/schema'
import { createTagSchema, parseBody } from '../../../../utils/validation'
import { badRequest, conflict } from '../../../../utils/errors'

export default defineHandler(async (event) => {
  const body = await event.req.json().catch(() => null)
  const parsed = parseBody(createTagSchema, body)

  if ('error' in parsed) {
    return badRequest('Validation failed', parsed.error.flatten().fieldErrors)
  }

  const db = getDb()
  const userId = event.context.user.id

  const [created] = await db
    .insert(tags)
    .values({ userId, name: parsed.data.name })
    .onConflictDoNothing()
    .returning()

  if (!created) {
    return conflict('Tag already exists')
  }

  return new Response(
    JSON.stringify({ data: created }),
    { status: 201, headers: { 'Content-Type': 'application/json' } },
  )
})
