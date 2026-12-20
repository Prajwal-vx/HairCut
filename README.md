# Uptown Hair

Appointment and salon management website for Uptown Hair in Birtamode, Nepal. Built with Next.js App Router, React, TypeScript, and Tailwind CSS.

## Local development

1. Install dependencies with `npm install`.
2. Start the app with `npm run dev` and open `http://localhost:3000`.

Local development uses a JSON database under `data/` and creates a private development JWT secret there. No `.env.local` file is required for the basic local experience. Add optional integrations only when you have their credentials; see [ENV_SETUP.md](ENV_SETUP.md).

Available scripts: `npm run dev`, `npm run build`, `npm run start`, `npm run lint`, `npm run typecheck`, `npm run setup:admin`, and `npm run security:test` (runs the Node test suite).

## Project structure

```text
src/
  app/                 App Router pages, route metadata, error and not-found UI
    api/               HTTP route handlers, grouped by resource
  components/          Reusable UI, layout, booking, motion and provider components
  config/              Environment and public configuration
  constants/           Shared salon and domain constants
  context/             App-wide authentication, toast and notification state
  hooks/               Reusable client workflows and stateful behavior
  lib/                 Data access, security, metadata and utilities
  modules/             Feature-specific UI and domain logic
  services/            Typed clients for application API resources
  types/               Shared TypeScript declarations
data/                  Local JSON database files
public/                Static assets served from the site root
tests/                 Security and database configuration checks
```

## Application boundaries

- Keep route files focused on composing a page or accepting an HTTP request.
- Put reusable visual building blocks in `src/components`; group feature-specific UI and domain calculations in `src/modules`.
- Put browser-side workflows in `src/hooks`, shared state in `src/context`, and API calls in `src/services`.
- Put validation, response shaping, and reusable server logic in `src/lib`. API routes should validate input and identity, then delegate work to a service or domain helper.
- Keep secrets and server-only settings in `src/config/env.ts`. Only intentionally public settings may use the `NEXT_PUBLIC_` prefix.
- New routes should follow the resource pattern under `src/app/api/<resource>/route.ts`; wrap database access with `withDatabaseRoute` or `withReadDatabaseRoute` from `@/lib/db`, validate mutations with `validateOrigin` from `@/lib/auth`, and use `getRequestIdentity` from `@/lib/request-auth` for identity checks.

## Environment configuration

`.env.production.example` lists the production settings. Never commit `.env.local` or real credentials. Production requires a shared PostgreSQL database and unique `JWT_SECRET` and `NEXTAUTH_SECRET` values of at least 32 characters. Set `APP_ORIGIN`, `SITE_URL`, and `NEXTAUTH_URL` to the HTTPS site URL. Google OAuth, reminder scheduling, and email delivery require their corresponding optional credentials. See [ENV_SETUP.md](ENV_SETUP.md) and [deploy/README.md](deploy/README.md).

See [ENV_SETUP.md](ENV_SETUP.md) for the complete variable descriptions and deployment guidance.

## Operational notes

The app uses local JSON for development and switches to the shared PostgreSQL adapter when `DATABASE_URL` is set. Production requests fail closed without `DATABASE_URL`; do not use local JSON storage on a serverless or horizontally scaled deployment. The current PostgreSQL adapter stores the application state as one JSON document and serializes writes, so a normalized schema will be needed as traffic grows. Do not put credentials or private customer data in public assets or browser configuration.
