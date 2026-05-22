# Asbhi Lead Management Portal

This app is configured for Asbhi International Education Consultancy Pvt. Ltd. It uses the LeadRack student lead tracking and follow-up CRM foundation for education consultancies, study abroad consultancies, visa consultancies, and admission counseling teams.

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

- Asbhi-branded login as the default page
- Preserved LeadRack product detail page at `/product`
- Credentials login and protected app routes
- Organization scoping across leads, sources, stages, follow-ups, notes, activities, notifications, and audit logs
- Roles: Owner, Admin, Counselor, Viewer
- Dashboard KPIs, source/stage charts, counselor leaderboard, work queues
- Lead table with search, filters, sorting, pagination, and quick stage updates
- Add/edit lead form with Zod validation and duplicate detection
- CRM-style lead profile with overview, timeline, notes, follow-ups, details, conversion/loss actions
- Drag-and-drop pipeline board backed by database updates
- Follow-up center with due today, overdue, upcoming, completed, and no-next-action queues
- Analytics for acquisition, source performance, country visa success rates, counselor performance, funnel, follow-up discipline, lost reasons
- Team, sources, settings, stages, country and intake configuration
- Admin country audit CSV export from analytics
- Student pipeline email-notification outbox prepared for future provider integration
- Demo seed data with realistic Nepali consultancy examples

## Local Setup

```bash
npm install
cp .env.example .env
npm run db:push
npm run db:reset:asbhi -- --confirm-reset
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
npm run db:reset:asbhi -- --confirm-reset
```

`db:apply` loads `.env.local` and applies generated SQL migrations directly through the libSQL client. Use it when targeting Turso from local development. `db:push` is convenient for local setup, but depending on your Drizzle CLI version it may not load `.env.local` unless the config loads dotenv.

For a fresh Asbhi production/Turso setup, run `npm run db:apply` first, then `npm run db:reset:asbhi -- --confirm-reset`. The reset command deletes all users, memberships, leads, follow-ups, notes, activities, notifications, tags, sources, stages, countries, intakes, and organizations, then recreates only the Asbhi organization with default lead stages, sources, countries, and intakes. Do not run it after real leads have been entered.

## User Provisioning

Public self-registration is disabled. Users should be created directly in Turso and attached to the Asbhi organization membership.

You can also create or update users from the command line without manually generating password hashes:

```bash
npm run db:user:create -- --name "Admin User" --email admin@asbhi.edu.np --role owner
npm run db:user:create -- --name "Counselor User" --email counselor@asbhi.edu.np --role counselor
npm run db:user:password -- --email admin@asbhi.edu.np --password "NewPassword@123"
```

Roles:

- `owner`: full access, including settings and team management
- `admin`: full operational access, including settings and team management
- `counselor`: sees and works on assigned leads/follow-ups
- `viewer`: read-only dashboard/reporting access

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
