# HyProcure – India's Hydrogen Sourcing Platform

B2B sourcing and lead-generation platform for India's hydrogen economy. Built with **Hono**, **JSX SSR**, **Cloudflare Pages**, and **Supabase Postgres**.

## Tech stack

| Layer | Technology |
|-------|------------|
| Runtime | Cloudflare Pages (single Worker) |
| Web | Hono + JSX SSR |
| Database | Supabase Postgres (D1 removed) |
| Auth | Supabase Auth + `profiles` (admin role) |
| Storage | Supabase Storage (`product-images`, `documents`) |
| API | REST `/api/v1/*` with Zod validation |

## Local development

### Prerequisites

- Node.js 20+
- [Supabase CLI](https://supabase.com/docs/guides/cli)
- Wrangler CLI (via `npm install`)

### Setup

```bash
npm install --ignore-scripts   # use plain npm install on Node 22 LTS if sharp issues occur
cp .env.example .dev.vars
cp .dev.vars.example .dev.vars   # then fill keys from `supabase status`

# Start Supabase (Postgres, Auth, Storage)
npm run db:start
npm run db:reset    # migrations + seed

# Run app
npm run dev         # http://localhost:5173
```

Get local Supabase keys:

```bash
supabase status
```

Copy `API URL`, `anon key`, and `service_role key` into `.dev.vars`:

```
SUPABASE_URL=http://127.0.0.1:54321
SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
ENVIRONMENT=development
CORS_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
```

### Create admin user (no default password in seed)

```bash
supabase auth admin create-user --email admin@hyprocure.com --password 'YOUR_SECURE_PASSWORD'
```

The `profiles` row is created automatically via trigger with `role = admin`.

## API

| Endpoint | Description |
|----------|-------------|
| `GET /api/v1/health` | Health check |
| `GET /api/v1/products` | Product catalog |
| `POST /api/v1/inquiries` | Submit inquiry |
| `POST /api/v1/supplier-signup` | Supplier application |
| `POST /api/v1/admin/login` | Admin login (sets HttpOnly cookies) |
| `GET /api/v1/admin/*` | Admin CRUD (session required) |

Legacy `/api/*` paths redirect to `/api/v1/*`.

## Deployment (Cloudflare Pages)

1. Create a **production** Supabase project (separate from dev).
2. Apply migrations: `supabase link` then `npm run db:migrate`
3. Set Wrangler secrets:

```bash
npx wrangler pages secret put SUPABASE_URL --project-name hyprocure
npx wrangler pages secret put SUPABASE_ANON_KEY --project-name hyprocure
npx wrangler pages secret put SUPABASE_SERVICE_ROLE_KEY --project-name hyprocure
npx wrangler pages secret put ADMIN_EMAIL --project-name hyprocure
npx wrangler pages secret put EMAIL_API_KEY --project-name hyprocure
```

4. Deploy:

```bash
npm run deploy
```

## Project structure

```
src/
  index.tsx           # App bootstrap, API mount
  pages/register.tsx  # SSR page routes
  pages/data.ts       # Shared data loaders (SSR + API)
  routes/v1/          # REST API
  db/                 # Supabase repositories
  services/           # Business logic
  schemas/            # Zod DTOs
  middleware/         # Auth, CORS, rate limits
supabase/
  migrations/         # Postgres schema, RLS, storage
  seed.sql            # Dev catalog seed
```

## Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Vite dev server |
| `npm run build` | Production build to `dist/` |
| `npm run db:start` | Local Supabase |
| `npm run db:reset` | Reset DB + seed |
| `npm test` | Vitest unit tests |

## Security notes

- Service role key is **server-only** (Wrangler secrets / `.dev.vars`).
- Admin sessions use **HttpOnly cookies** (no `localStorage` tokens).
- RLS enabled on all tables; public insert only on inquiries and supplier signups.
- Rate limits on login, inquiries, and supplier signup.

*Last updated: May 2026 — Supabase migration complete*
