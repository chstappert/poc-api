import { z } from 'zod'

export const createBookmarkSchema = z.object({
  url: z.string().url('Invalid URL'),
  title: z.string().min(1, 'Title is required').max(500),
  description: z.string().max(2000).optional(),
  faviconUrl: z.string().url().optional(),
  tags: z.array(z.string().min(1).max(100)).max(20).optional(),
})

export const updateBookmarkSchema = z.object({
  url: z.string().url('Invalid URL').optional(),
  title: z.string().min(1).max(500).optional(),
  description: z.string().max(2000).nullable().optional(),
  faviconUrl: z.string().url().nullable().optional(),
  tags: z.array(z.string().min(1).max(100)).max(20).optional(),
})

export const createTagSchema = z.object({
  name: z.string().min(1, 'Tag name is required').max(100),
})

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  perPage: z.coerce.number().int().min(1).max(100).default(20),
})

export const bookmarkQuerySchema = paginationSchema.extend({
  tag: z.string().optional(),
  search: z.string().max(200).optional(),
})

export function parseBody<T>(schema: z.ZodSchema<T>, data: unknown): { data: T } | { error: z.ZodError } {
  const result = schema.safeParse(data)
  if (!result.success) {
    return { error: result.error }
  }
  return { data: result.data }
}
