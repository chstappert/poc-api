import { defineHandler } from 'nitro'
import { useLogger } from 'evlog/nitro/v3'
import { eq, and } from 'drizzle-orm'
import { getDb } from '../../../../db/index'
import { bookmarks, bookmarkTags, tags } from '../../../../db/schema'
import { createBookmarkSchema, parseBody } from '../../../../utils/validation'
import { badRequest } from '../../../../utils/errors'

export default defineHandler(async (event) => {
  const body = await event.req.json().catch(() => null)
  const parsed = parseBody(createBookmarkSchema, body)

  if ('error' in parsed) {
    return badRequest('Validation failed', parsed.error.flatten().fieldErrors)
  }

  const { tags: tagNames, ...bookmarkData } = parsed.data
  const db = getDb()
  const userId = event.context.user.id

  const [created] = await db
    .insert(bookmarks)
    .values({
      ...bookmarkData,
      userId,
    })
    .returning()

  // Handle tags
  const resolvedTags: string[] = []
  if (tagNames && tagNames.length > 0) {
    for (const tagName of tagNames) {
      // Upsert tag
      const [tag] = await db
        .insert(tags)
        .values({ userId, name: tagName })
        .onConflictDoNothing()
        .returning()

      const existing = tag ?? (
        await db
          .select()
          .from(tags)
          .where(and(eq(tags.userId, userId), eq(tags.name, tagName)))
          .limit(1)
      )[0]

      if (existing) {
        await db
          .insert(bookmarkTags)
          .values({ bookmarkId: created.id, tagId: existing.id })
          .onConflictDoNothing()
        resolvedTags.push(existing.name)
      }
    }
  }

  const log = useLogger(event)
  log.set({ bookmark: { id: created.id, url: created.url, tags: resolvedTags } })

  return new Response(
    JSON.stringify({
      data: { ...created, tags: resolvedTags },
    }),
    { status: 201, headers: { 'Content-Type': 'application/json' } },
  )
})
