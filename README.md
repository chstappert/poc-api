# poc-api — Bookmark Manager API + Frontend

A proof-of-concept monorepo for learning the **Vite ecosystem** end-to-end: a REST API built with Nitro v3 and a Nuxt 3 frontend consuming it.

## Stack

| Layer | Tool | Version |
|---|---|---|
| API server | [Nitro](https://nitro.build) (standalone) | v3 beta |
| Build | [Vite](https://vite.dev) | v8 |
| ORM | [Drizzle ORM](https://orm.drizzle.team) | v0.44 |
| Validation | [Zod](https://zod.dev) | v3.25 |
| Database | PostgreSQL | 17 (Alpine) |
| Frontend | [Nuxt](https://nuxt.com) | v3.17 |
| UI | [@nuxt/ui](https://ui3.nuxt.com) + Tailwind CSS v4 | v3 |
| Tests | [Vitest](https://vitest.dev) | v4 |
| Monorepo | pnpm workspaces | 10.11 |

## Monorepo Structure

```
poc-api/
├── packages/
│   ├── api/              # Nitro API server (@poc-api/api)
│   │   ├── routes/       # File-based API routes
│   │   ├── middleware/    # Numbered middleware (cors, auth, rate-limit)
│   │   ├── db/           # Drizzle schema, migrations, seed
│   │   └── utils/        # Validation schemas, error helpers
│   └── web/              # Nuxt frontend (@poc-api/web)
│       ├── pages/        # Login + bookmarks page
│       ├── composables/  # useAuth (API key + $fetch wrapper)
│       ├── middleware/    # Global auth guard
│       └── assets/css/   # Tailwind + Nuxt UI entry
├── docker-compose.yml    # PostgreSQL 17
├── .env.example          # Environment variables template
└── pnpm-workspace.yaml
```

## Prerequisites

- **Node.js** ≥ 22
- **pnpm** ≥ 10 (`corepack enable`)
- **Docker** (for PostgreSQL)

## Getting Started

```bash
# 1. Install dependencies
pnpm install

# 2. Start PostgreSQL
docker compose up -d

# 3. Copy environment file
cp .env.example packages/api/.env

# 4. Run database migrations
pnpm --filter @poc-api/api db:migrate

# 5. Seed test user & API key (prints the key — save it!)
pnpm --filter @poc-api/api db:seed

# 6. Start both servers
pnpm dev:all
```

| Service | URL |
|---|---|
| API (Swagger docs) | http://localhost:3000 |
| Frontend | http://localhost:3100 |

Open the frontend, paste the API key from step 5, and start managing bookmarks.

## Scripts

| Command | Description |
|---|---|
| `pnpm dev` | Start API server only |
| `pnpm dev:web` | Start Nuxt frontend only |
| `pnpm dev:all` | Start both in parallel |
| `pnpm build` | Build API for production |
| `pnpm build:web` | Build frontend for production |
| `pnpm test` | Run API tests (Vitest) |
| `pnpm lint` | Lint all packages |
| `pnpm fmt` | Format all packages |

### Database Scripts (API package)

```bash
pnpm --filter @poc-api/api db:generate   # Generate migrations from schema changes
pnpm --filter @poc-api/api db:migrate    # Apply pending migrations
pnpm --filter @poc-api/api db:seed       # Create dev user + API key
```

## Environment Variables

Copy `.env.example` to `packages/api/.env`:

| Variable | Default | Description |
|---|---|---|
| `DATABASE_URL` | `postgresql://postgres:dev@localhost:5432/poc_api` | PostgreSQL connection string |
| `API_SECRET` | `change-me-in-production` | Reserved for future use |
| `RATE_LIMIT_MAX` | `100` | Max requests per 60s per API key |

The API also reads `NITRO_`-prefixed variants for Nitro runtime config.

The frontend uses Nuxt's `NUXT_PUBLIC_API_BASE` to override the API URL (defaults to `http://localhost:3200`).

## API Endpoints

All `/api/**` routes require `Authorization: Bearer <api-key>` header.

### System (no auth)

| Method | Path | Description |
|---|---|---|
| GET | `/` | Redirect to Swagger docs |
| GET | `/docs` | Interactive API docs (Scalar) |
| GET | `/_health` | Health check |
| GET | `/_openapi.json` | OpenAPI 3.1.0 spec |

### Bookmarks

| Method | Path | Description |
|---|---|---|
| GET | `/api/v1/bookmarks` | List bookmarks (paginated, searchable, filterable by tag) |
| POST | `/api/v1/bookmarks` | Create bookmark |
| GET | `/api/v1/bookmarks/:id` | Get single bookmark |
| PUT | `/api/v1/bookmarks/:id` | Update bookmark |
| DELETE | `/api/v1/bookmarks/:id` | Delete bookmark |

### Tags

| Method | Path | Description |
|---|---|---|
| GET | `/api/v1/tags` | List tags with bookmark counts |
| POST | `/api/v1/tags` | Create tag |
| DELETE | `/api/v1/tags/:id` | Delete tag |

### Account & API Keys

| Method | Path | Description |
|---|---|---|
| GET | `/api/v1/account` | Get current user profile |
| GET | `/api/v1/account/keys` | List API keys |
| POST | `/api/v1/account/keys` | Create new API key (raw key shown once) |
| DELETE | `/api/v1/account/keys/:id` | Revoke API key |

## Authentication

The API uses **stateless Bearer token authentication** with API keys:

- Keys are prefixed with `bm_` followed by 48 random characters
- Only the SHA-256 hash is stored in the database
- The raw key is returned **once** at creation — treat it like a password
- Pass it via `Authorization: Bearer bm_...` header

The Nuxt frontend stores the key in a cookie (`useCookie`) and injects it automatically via a `$fetch.create()` wrapper.

## Database Schema

Five tables managed by Drizzle ORM:

- **users** — `id`, `email` (unique), `name`
- **api_keys** — `key_hash` (SHA-256), `key_prefix`, `name`, `scopes`, soft-delete via `revoked_at`
- **bookmarks** — `url`, `title`, `description`, `favicon_url`
- **tags** — `name` (unique per user)
- **bookmark_tags** — Junction table (many-to-many)

All records are scoped to a user. Cascade deletes ensure cleanup.

## Learnings

See [LEARNINGS.md](./LEARNINGS.md) for detailed technical decisions, gotchas, and insights from building this POC.
