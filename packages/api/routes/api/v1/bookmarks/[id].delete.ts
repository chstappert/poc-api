import { defineHandler } from 'nitro'
import { eq, and } from 'drizzle-orm'
import { getDb } from '../../../../db/index'
import { bookmarks, bookmarkTags } from '../../../../db/schema'
import { notFound } from '../../../../utils/errors'

export default defineHandler(async (event) => {
  const id = event.context.params?.id
  if (!id) return notFound()

  const db = getDb()
  const userId = event.context.user.id

  // Delete bookmark (cascade deletes bookmark_tags)
  const [deleted] = await db
    .delete(bookmarks)
    .where(and(eq(bookmarks.id, id), eq(bookmarks.userId, userId)))
    .returning({ id: bookmarks.id })

  if (!deleted) return notFound('Bookmark not found')

  return new Response(null, { status: 204 })
})
