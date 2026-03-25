import { defineHandler } from 'nitro'
import { eq, and } from 'drizzle-orm'
import { getDb } from '../../../../db/index'
import { bookmarks, bookmarkTags, tags } from '../../../../db/schema'
import { updateBookmarkSchema, parseBody } from '../../../../utils/validation'
import { badRequest, notFound } from '../../../../utils/errors'

export default defineHandler(async (event) => {
  const id = event.context.params?.id
  if (!id) return notFound()

  const body = await event.req.json().catch(() => null)
  const parsed = parseBody(updateBookmarkSchema, body)

  if ('error' in parsed) {
    return badRequest('Validation failed', parsed.error.flatten().fieldErrors)
  }

  const { tags: tagNames, ...updateData } = parsed.data
  const db = getDb()
  const userId = event.context.user.id

  // Update bookmark fields
  const fieldsToUpdate: Record<string, unknown> = { updatedAt: new Date() }
  if (updateData.url !== undefined) fieldsToUpdate.url = updateData.url
  if (updateData.title !== undefined) fieldsToUpdate.title = updateData.title
  if (updateData.description !== undefined) fieldsToUpdate.description = updateData.description
  if (updateData.faviconUrl !== undefined) fieldsToUpdate.faviconUrl = updateData.faviconUrl

  const [updated] = await db
    .update(bookmarks)
    .set(fieldsToUpdate)
    .where(and(eq(bookmarks.id, id), eq(bookmarks.userId, userId)))
    .returning()

  if (!updated) return notFound('Bookmark not found')

  // Replace tags if provided
  if (tagNames !== undefined) {
    // Remove existing tags
    await db.delete(bookmarkTags).where(eq(bookmarkTags.bookmarkId, id))

    // Add new tags
    for (const tagName of tagNames) {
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
          .values({ bookmarkId: id, tagId: existing.id })
          .onConflictDoNothing()
      }
    }
  }

  // Fetch final tags
  const tagRows = await db
    .select({ name: tags.name })
    .from(bookmarkTags)
    .innerJoin(tags, eq(bookmarkTags.tagId, tags.id))
    .where(eq(bookmarkTags.bookmarkId, updated.id))

  return {
    data: {
      ...updated,
      tags: tagRows.map((t) => t.name),
    },
  }
})
