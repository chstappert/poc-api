import { drizzle } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'
import * as schema from './schema'

let _db: ReturnType<typeof drizzle<typeof schema>> | undefined

export function getDb(connectionString?: string) {
  if (!_db) {
    const url = connectionString || process.env.DATABASE_URL
    if (!url) {
      throw new Error('DATABASE_URL is not set')
    }
    const client = postgres(url)
    _db = drizzle(client, { schema })
  }
  return _db
}
