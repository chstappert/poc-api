import { defineHandler } from 'nitro'
import { eq, and } from 'drizzle-orm'
import { getDb } from '../../../../db/index'
import { bookmarks, bookmarkTags, tags } from '../../../../db/schema'
import { notFound } from '../../../../utils/errors'

export default defineHandler(async (event) => {
  const id = event.context.params?.id
  if (!id) return notFound()

  const db = getDb()
  const userId = event.context.user.id

  const [bookmark] = await db
    .select()
    .from(bookmarks)
    .where(and(eq(bookmarks.id, id), eq(bookmarks.userId, userId)))
    .limit(1)

  if (!bookmark) return notFound('Bookmark not found')

  // Fetch tags
  const tagRows = await db
    .select({ name: tags.name })
    .from(bookmarkTags)
    .innerJoin(tags, eq(bookmarkTags.tagId, tags.id))
    .where(eq(bookmarkTags.bookmarkId, bookmark.id))

  return {
    data: {
      ...bookmark,
      tags: tagRows.map((t) => t.name),
    },
  }
})
