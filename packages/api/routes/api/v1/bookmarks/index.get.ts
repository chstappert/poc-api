import { defineHandler } from 'nitro'
import { eq, and, sql, ilike, inArray } from 'drizzle-orm'
import { getDb } from '../../../../db/index'
import { bookmarks, bookmarkTags, tags } from '../../../../db/schema'
import { bookmarkQuerySchema, parseBody } from '../../../../utils/validation'
import { badRequest } from '../../../../utils/errors'
import { paginate, getOffset } from '../../../../utils/pagination'

export default defineHandler(async (event) => {
  const url = new URL(event.req.url!)
  const params = Object.fromEntries(url.searchParams)
  const parsed = parseBody(bookmarkQuerySchema, params)

  if ('error' in parsed) {
    return badRequest('Invalid query parameters', parsed.error.flatten().fieldErrors)
  }

  const { page, perPage, tag, search } = parsed.data
  const db = getDb()
  const userId = event.context.user.id
  const offset = getOffset(page, perPage)

  const conditions = [eq(bookmarks.userId, userId)]

  if (search) {
    conditions.push(
      sql`(${ilike(bookmarks.title, `%${search}%`)} OR ${ilike(bookmarks.url, `%${search}%`)})`,
    )
  }

  // If filtering by tag, get bookmark IDs that have the tag
  let bookmarkIds: string[] | undefined
  if (tag) {
    const taggedBookmarks = await db
      .select({ bookmarkId: bookmarkTags.bookmarkId })
      .from(bookmarkTags)
      .innerJoin(tags, eq(bookmarkTags.tagId, tags.id))
      .where(and(eq(tags.userId, userId), eq(tags.name, tag)))

    bookmarkIds = taggedBookmarks.map((r) => r.bookmarkId)
    if (bookmarkIds.length === 0) {
      return paginate([], 0, page, perPage)
    }
    conditions.push(inArray(bookmarks.id, bookmarkIds))
  }

  const where = and(...conditions)

  const [countResult] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(bookmarks)
    .where(where)

  const rows = await db
    .select()
    .from(bookmarks)
    .where(where)
    .orderBy(bookmarks.createdAt)
    .limit(perPage)
    .offset(offset)

  // Fetch tags for each bookmark
  const rowIds = rows.map((r) => r.id)
  let tagMap = new Map<string, string[]>()

  if (rowIds.length > 0) {
    const tagRows = await db
      .select({
        bookmarkId: bookmarkTags.bookmarkId,
        tagName: tags.name,
      })
      .from(bookmarkTags)
      .innerJoin(tags, eq(bookmarkTags.tagId, tags.id))
      .where(inArray(bookmarkTags.bookmarkId, rowIds))

    for (const tr of tagRows) {
      const existing = tagMap.get(tr.bookmarkId) ?? []
      existing.push(tr.tagName)
      tagMap.set(tr.bookmarkId, existing)
    }
  }

  const data = rows.map((row) => ({
    ...row,
    tags: tagMap.get(row.id) ?? [],
  }))

  return paginate(data, countResult.count, page, perPage)
})
