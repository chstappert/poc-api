import { defineHandler } from 'nitro'
import { eq, and } from 'drizzle-orm'
import { getDb } from '../../../../db/index'
import { tags } from '../../../../db/schema'
import { notFound } from '../../../../utils/errors'

export default defineHandler(async (event) => {
  const id = event.context.params?.id
  if (!id) return notFound()

  const db = getDb()
  const userId = event.context.user.id

  // Cascade deletes bookmark_tags entries automatically
  const [deleted] = await db
    .delete(tags)
    .where(and(eq(tags.id, id), eq(tags.userId, userId)))
    .returning({ id: tags.id })

  if (!deleted) return notFound('Tag not found')

  return new Response(null, { status: 204 })
})
