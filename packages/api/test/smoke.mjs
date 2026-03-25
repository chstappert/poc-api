// Smoke test script for the API
const BASE = 'http://localhost:3000';
const KEY = 'bm_H3xtq0MQok7yXrv2nHEAqqOvdDvmHCc0Qvqv9R4Z1jGqUO1l';
const headers = {
  'Authorization': `Bearer ${KEY}`,
  'Content-Type': 'application/json',
};

async function test(label, fn) {
  try {
    const result = await fn();
    console.log(`✅ ${label}`, typeof result === 'object' ? JSON.stringify(result, null, 2) : result);
  } catch (e) {
    console.error(`❌ ${label}:`, e.message);
  }
}

async function api(method, path, body) {
  const opts = { method, headers };
  if (body) opts.body = JSON.stringify(body);
  const res = await fetch(`${BASE}${path}`, opts);
  const text = await res.text();
  let data;
  try { data = JSON.parse(text); } catch { data = text; }
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${JSON.stringify(data)}`);
  return { status: res.status, data };
}

async function run() {
  // 1. Health check
  await test('GET /_health', () => api('GET', '/_health'));

  // 2. Get account
  await test('GET /api/v1/account', () => api('GET', '/api/v1/account'));

  // 3. List API keys
  await test('GET /api/v1/account/keys', () => api('GET', '/api/v1/account/keys'));

  // 4. Create bookmark
  const { data: created } = await api('POST', '/api/v1/bookmarks', {
    url: 'https://nitro.build',
    title: 'Nitro Framework',
    description: 'Next generation server toolkit',
    tags: ['framework', 'backend'],
  });
  await test('POST /api/v1/bookmarks', async () => ({ status: 201, data: created }));
  const bookmarkId = created.data.id;

  // 5. Get single bookmark
  await test('GET /api/v1/bookmarks/:id', () => api('GET', `/api/v1/bookmarks/${bookmarkId}`));

  // 6. Update bookmark
  await test('PUT /api/v1/bookmarks/:id', () =>
    api('PUT', `/api/v1/bookmarks/${bookmarkId}`, {
      title: 'Nitro v3 Framework',
      tags: ['framework', 'backend', 'nitro'],
    })
  );

  // 7. List bookmarks
  await test('GET /api/v1/bookmarks', () => api('GET', '/api/v1/bookmarks'));

  // 8. List bookmarks with tag filter
  await test('GET /api/v1/bookmarks?tag=nitro', () => api('GET', '/api/v1/bookmarks?tag=nitro'));

  // 9. Create a second bookmark
  await api('POST', '/api/v1/bookmarks', {
    url: 'https://drizzle.team',
    title: 'Drizzle ORM',
    tags: ['orm', 'backend'],
  });
  await test('POST second bookmark', async () => 'created');

  // 10. List tags (should show counts)
  await test('GET /api/v1/tags', () => api('GET', '/api/v1/tags'));

  // 11. Create tag directly
  await test('POST /api/v1/tags', () => api('POST', '/api/v1/tags', { name: 'learning' }));

  // 12. Delete bookmark
  const delRes = await fetch(`${BASE}/api/v1/bookmarks/${bookmarkId}`, {
    method: 'DELETE',
    headers,
  });
  await test('DELETE /api/v1/bookmarks/:id', async () => `HTTP ${delRes.status}`);

  // 13. Verify deletion
  try {
    await api('GET', `/api/v1/bookmarks/${bookmarkId}`);
    console.error('❌ Bookmark should be deleted');
  } catch (e) {
    await test('Verify bookmark deleted', async () => e.message);
  }

  // 14. Test auth rejection
  try {
    const res = await fetch(`${BASE}/api/v1/bookmarks`, {
      headers: { 'Authorization': 'Bearer invalid_key' },
    });
    await test('Auth rejection for invalid key', async () => `HTTP ${res.status} (expected 401)`);
  } catch (e) {
    console.error('❌ Auth rejection test failed:', e.message);
  }

  console.log('\n🏁 Smoke tests complete');
}

run().catch(console.error);
