# LeadRack

LeadRack is a student lead tracking and follow-up CRM for education consultancies, study abroad consultancies, visa consultancies, and admission counseling teams.

**Positioning:** Never miss a student follow-up again.

## Tech Stack

- Next.js App Router, TypeScript, Tailwind CSS
- shadcn/ui-style component system
- Framer Motion, Lucide React, Recharts
- TanStack Table, dnd-kit
- React Hook Form + Zod
- Drizzle ORM with libSQL/Turso
- Custom credentials auth with bcrypt password hashes and signed HTTP-only JWT cookies

## Features

- Public marketing landing page
- Credentials login, organization registration, protected app routes
- Multi-tenant organization scoping across leads, sources, stages, follow-ups, notes, activities, notifications, and audit logs
- Roles: Owner, Admin, Counselor, Viewer
- Dashboard KPIs, source/stage charts, counselor leaderboard, work queues
- Lead table with search, filters, sorting, pagination, CSV export, quick stage updates
- Add/edit lead form with Zod validation and duplicate detection
- CRM-style lead profile with overview, timeline, notes, follow-ups, details, conversion/loss actions
- Drag-and-drop pipeline board backed by database updates
- Follow-up center with due today, overdue, upcoming, completed, and no-next-action queues
- Analytics for acquisition, source performance, counselor performance, funnel, follow-up discipline, lost reasons
- Team, sources, settings, stages, import/export
- Demo seed data with realistic Nepali consultancy examples

## Local Setup

```bash
npm install
cp .env.example .env
npm run db:push
npm run db:seed
npm run dev
```

Open `http://localhost:3000`.

## Environment Variables

```env
TURSO_DATABASE_URL=file:local.db
TURSO_AUTH_TOKEN=
AUTH_SECRET=replace-with-a-long-random-secret
NEXTAUTH_URL=http://localhost:3000
APP_URL=http://localhost:3000
```

For production, set `TURSO_DATABASE_URL` to your Turso database URL and `TURSO_AUTH_TOKEN` to a database token.

## Database Commands

```bash
npm run db:generate
npm run db:migrate
npm run db:apply
npm run db:push
npm run db:studio
npm run db:seed
```

`db:apply` loads `.env.local` and applies generated SQL migrations directly through the libSQL client. Use it when targeting Turso from local development. `db:push` is convenient for local setup, but depending on your Drizzle CLI version it may not load `.env.local` unless the config loads dotenv.

## Demo Credentials

- Owner: `owner@demo.com` / `Password@123`
- Admin: `admin@demo.com` / `Password@123`
- Counselor: `sanjay@demo.com` / `Password@123`

## Vercel + Turso Deployment

1. Create a Turso database.
2. Copy the database URL and create an auth token.
3. Add environment variables in Vercel:
   - `TURSO_DATABASE_URL`
   - `TURSO_AUTH_TOKEN`
   - `AUTH_SECRET`
   - `NEXTAUTH_URL`
   - `APP_URL`
4. Run migrations against Turso:

```bash
TURSO_DATABASE_URL=libsql://your-db.turso.io TURSO_AUTH_TOKEN=your-token npm run db:migrate
```

5. Deploy to Vercel with the default Next.js settings.

## Folder Structure

```text
src/
  app/                 Public pages, protected routes, API routes
  components/          UI, layout, dashboard, leads, pipeline, analytics
  lib/                 Auth, db, validations, permissions, constants, utils
  server/              Server actions and server queries
  types/               Shared TypeScript types
drizzle/
  schema.ts            Drizzle schema
  migrations/          Generated migrations
  seed.ts              Demo seed data
```

## Roadmap

- Email/SMS/WhatsApp provider integrations
- Scheduled notification worker for overdue follow-ups
- Organization switcher for users in multiple consultancies
- Saved filters and custom reports
- Webhook/API lead capture from websites and ad forms
