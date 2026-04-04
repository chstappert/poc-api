# LEARNINGS.md — POC API + Nuxt Frontend

## Goal
Build a REST API with the Vite ecosystem (Nitro, Drizzle, Zod) and consume it from a Nuxt frontend.
Learn how the pieces fit together in a monorepo.

---

## Stack Overview

| Layer      | Tool                  | Role                                  |
|------------|-----------------------|---------------------------------------|
| API server | **Nitro v3** (beta)   | Lightweight H3-based server framework |
| Build      | **Vite 8**            | Dev server + bundler for both packages |
| ORM        | **Drizzle ORM**       | Type-safe PostgreSQL queries          |
| Validation | **Zod**               | Runtime schema validation             |
| Frontend   | **Nuxt 3**            | Vue 3 SSR framework (also uses Nitro) |
| UI         | **@nuxt/ui v3**       | Tailwind-based component library      |
| Monorepo   | **pnpm workspaces**   | Package management                    |

---

## Key Technical Decisions

### 1. API Key Authentication (not JWT, not sessions)
- Chose stateless Bearer token auth with `bm_` prefixed API keys
- Keys are hashed with SHA-256 before storage (only hash in DB, never raw key)
- Raw key shown **once** at creation — mimics how GitHub/Stripe handle API keys
- **Why**: Simpler than JWT (no refresh tokens, no expiry logic), good for API-first apps

### 2. Nitro as standalone API server
- Nitro is the server engine _inside_ Nuxt, but can run standalone
- File-based routing: `routes/api/v1/bookmarks/index.get.ts` → `GET /api/v1/bookmarks`
- Numbered middleware files (`1.logger.ts`, `2.cors.ts`, `3.auth.ts`) control execution order
- **Learning**: Nitro standalone is great for APIs — same DX as Nuxt server routes

### 3. Drizzle ORM over Prisma
- Drizzle is SQL-first: you write queries that look like SQL, not abstract method chains
- Schema is defined in TypeScript (not a separate DSL like Prisma schema)
- Migrations generated via `drizzle-kit` from schema diffs
- **Learning**: Drizzle feels closer to raw SQL, which is good for learning

### 4. Nuxt Frontend with `$fetch.create()`
- Created an `apiFetch` wrapper via `$fetch.create()` with automatic Bearer token injection
- API key stored in a cookie (SSR-safe, persists across sessions)
- `onResponseError` hook auto-redirects to login on 401
- **Learning**: `$fetch.create()` is the ofetch factory pattern — cleaner than axios interceptors

### 5. Cookie-based key storage (not localStorage)
- `useCookie()` works on both server and client in Nuxt (SSR-safe)
- `localStorage` would break SSR hydration and cause flash-of-unauthenticated-content
- Cookie has `sameSite: 'lax'` and 1-year expiry
- **Learning**: Always use `useCookie()` in Nuxt for auth tokens — it's the SSR-safe way

### 6. Global route middleware for auth
- `middleware/auth.global.ts` runs on every navigation
- Redirects unauthenticated users to `/login`, authenticated users away from `/login`
- Uses `defineNuxtRouteMiddleware()` — the Nuxt composable for type-safe middleware

### 7. CORS — permissive in dev
- API echoes back the request `Origin` header (or `*`)
- Allows `Authorization` and `Content-Type` headers
- Handles OPTIONS preflight with 204
- **Note**: Must lock down origins for production

---

## Monorepo Structure

```
poc-api/
├── packages/api/     → Nitro API server (port 3000)
├── packages/web/     → Nuxt frontend (port 3100)
├── docker-compose.yml → PostgreSQL 17
├── pnpm-workspace.yaml
└── package.json      → Root scripts (dev, dev:web, dev:all)
```

**Useful commands:**
```bash
docker compose up -d          # Start PostgreSQL
pnpm dev                      # Start API only
pnpm dev:web                  # Start Nuxt frontend only
pnpm dev:all                  # Start both in parallel
pnpm --filter @poc-api/api db:seed   # Create test user + API key
```

---

## Gotchas & Pitfalls

1. **Port conflicts**: Both Nitro (API) and Nuxt use port 3000 by default. Nuxt must use a different port (3100).
2. **`$fetch` vs `useFetch`**: `$fetch` is the raw function (good for event handlers). `useFetch` is the composable with caching/SSR support (good for page data).
3. **Headers in ofetch**: `options.headers` in `onRequest` may not be a `Headers` instance — wrap with `new Headers()` before calling `.set()`.
4. **Nuxt Icon collections**: Must install `@iconify-json/<collection>` locally or icons won't render in dev.
5. **pnpm workspace**: `packages/*` glob automatically picks up new packages — no need to update workspace config.
6. **Nuxt UI v3 CSS setup is NOT automatic**: The module generates `.nuxt/ui.css` but does NOT register it. You **must** create `assets/css/main.css` with `@import "tailwindcss"; @import "@nuxt/ui";` and add `css: ['~/assets/css/main.css']` to `nuxt.config.ts`. Without this, zero styles load. Also requires `tailwindcss` + `@tailwindcss/vite` as explicit devDependencies — they are peer deps, not bundled.
7. **USelect empty value crash**: Nuxt UI v3's `<USelect>` throws if any item has `value: ''` (empty string). Use a sentinel like `'_all'` instead.
8. **SSR + cookie-based auth**: `useAsyncData` runs on server during SSR where the API cookie isn't forwarded to external APIs. Use `{ server: false }` for client-only fetching, or proxy through Nuxt server routes.

---

## What I'd Add Next

- [ ] Real user registration/login (email + password)
- [ ] API key scopes enforcement (read-only keys)
- [ ] Toast notifications for CRUD operations
- [ ] Optimistic UI updates
- [ ] Dark mode toggle
- [ ] E2E tests with Playwright
- [ ] Production deployment (Vercel/Cloudflare for Nuxt, Docker for API)
