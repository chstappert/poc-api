import { getDb } from './index'
import { users, apiKeys } from './schema'
import { generateApiKey, hashApiKey, getKeyPrefix } from '../utils/apiKey'

async function seed() {
  const db = getDb()

  console.log('Seeding database...')

  // Create test user
  const [user] = await db
    .insert(users)
    .values({
      email: 'dev@example.com',
      name: 'Dev User',
    })
    .onConflictDoNothing()
    .returning()

  if (!user) {
    console.log('User already exists, skipping seed.')
    process.exit(0)
  }

  // Generate API key
  const rawKey = generateApiKey()
  const keyHash = await hashApiKey(rawKey)
  const keyPrefix = getKeyPrefix(rawKey)

  await db.insert(apiKeys).values({
    userId: user.id,
    keyHash,
    keyPrefix,
    name: 'Default dev key',
  })

  console.log('')
  console.log('=== Seed Complete ===')
  console.log(`User:    ${user.email} (${user.id})`)
  console.log(`API Key: ${rawKey}`)
  console.log('')
  console.log('Save this API key — it will not be shown again.')
  console.log('')

  process.exit(0)
}

seed().catch((err) => {
  console.error('Seed failed:', err)
  process.exit(1)
})
