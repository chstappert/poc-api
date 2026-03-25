import { defineHandler } from 'nitro'
import { eq, sql } from 'drizzle-orm'
import { getDb } from '../../../../db/index'
import { tags, bookmarkTags } from '../../../../db/schema'

export default defineHandler(async (event) => {
  const db = getDb()
  const userId = event.context.user.id

  const rows = await db
    .select({
      id: tags.id,
      name: tags.name,
      createdAt: tags.createdAt,
      bookmarkCount: sql<number>`count(${bookmarkTags.bookmarkId})::int`,
    })
    .from(tags)
    .leftJoin(bookmarkTags, eq(tags.id, bookmarkTags.tagId))
    .where(eq(tags.userId, userId))
    .groupBy(tags.id, tags.name, tags.createdAt)
    .orderBy(tags.name)

  return { data: rows }
})
