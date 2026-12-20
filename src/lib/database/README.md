# Database module

- `local.ts` reads and writes the local JSON store in `data/salon_data.json`.
- `postgres.ts` wraps API handlers with the hosted Postgres transaction or read context.
- `context.ts` keeps each request's in-flight database state isolated.
- `seed.ts` defines the initial salon catalogue used by local and hosted storage.
- `../db.ts` preserves the import path used by API routes.

The hosted adapter stores the application state in the `public.salon_state` table.
Apply SQL files in `supabase/migrations` to the hosted database before deploying
with `DATABASE_URL` configured. The local JSON database is ignored by Git because
it can contain customer and authentication data.
