# ChaiForms

Production-ready SaaS foundation for a modern Google Forms alternative.

This checkpoint intentionally implements only the foundation:

- PostgreSQL schema with Drizzle ORM
- Google OAuth and email/password authentication with Auth.js / NextAuth
- Password hashing with bcryptjs
- User persistence in PostgreSQL
- Protected `/dashboard` and `/forms` routes
- tRPC context with `publicProcedure` and `protectedProcedure`
- Service and validation packages
- Environment validation and deployment-ready configuration

The form builder is intentionally not implemented in this step.

## Install Commands

The starter already includes most dependencies. Use these commands when setting up from scratch:

```bash
pnpm add drizzle-orm pg zod dotenv --filter @repo/database
pnpm add -D drizzle-kit tsx @types/pg dotenv-cli --filter @repo/database
pnpm add next-auth@5.0.0-beta.30 --filter @repo/auth
pnpm add next-auth@5.0.0-beta.30 --filter web
pnpm add bcryptjs --filter @repo/services
pnpm add @repo/database @repo/services @repo/validators --filter @repo/trpc
pnpm add clsx tailwind-merge --filter @repo/ui
```

Then install workspace links:

```bash
pnpm install
```

## Environment

Copy `.env.example` to `.env` and fill the values:

```bash
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/chaiforms"
GOOGLE_CLIENT_ID=""
GOOGLE_CLIENT_SECRET=""
AUTH_SECRET=""
AUTH_URL="http://localhost:3000"
NEXTAUTH_URL="http://localhost:3000"
NEXT_PUBLIC_API_URL="http://localhost:8000"
BASE_URL="http://localhost:8000"
WEB_URL="http://localhost:3000"
PORT="8000"
```

Generate `AUTH_SECRET` with:

```bash
openssl rand -base64 32
```

## Database

Generate and apply Drizzle migrations:

```bash
pnpm db:generate
pnpm db:migrate
```

Schema entrypoint:

```text
packages/database/schema.ts
```

Tables:

- `users`
- `forms`
- `form_fields`
- `responses`
- `response_answers`

## Architecture

```text
apps/
  api/        Express tRPC API
  web/        Next.js App Router app

packages/
  auth/       Auth.js configuration and handlers
  database/   Drizzle client, schemas, migrations
  services/   Business logic and DB-facing services
  trpc/       Routers, context, procedures
  ui/         Shared UI utilities
  validators/ Shared Zod schemas and env validation
```

## Development

```bash
pnpm dev
```

Web app:

```text
http://localhost:3000
```

API:

```text
http://localhost:8000
```

## Auth Flow

```text
Landing page -> Signup/Login -> Protected dashboard
```

Supported auth methods:

- Google OAuth
- Email/password credentials

Credentials passwords are hashed with bcryptjs before storage. Email verification emails, OTP, and forgot password are intentionally out of scope for this checkpoint.

Protected routes:

- `/dashboard`
- `/forms`

Unauthenticated users are redirected to `/login`.

## Deployment

For Vercel, set the same environment variables from `.env.example`.

Use these callback URLs in Google Cloud Console:

```text
http://localhost:3000/api/auth/callback/google
https://your-domain.com/api/auth/callback/google
```
