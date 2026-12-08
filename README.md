# TripSplit

> **Plan Together. Travel Together. Settle Smarter.**

TripSplit is a collaborative group travel planning and expense-sharing application. It is under active development.

## Stack

- React 18, TypeScript, Vite
- Tailwind CSS, Radix UI, Lucide React
- React Router
- Supabase Auth and PostgreSQL
- Leaflet / OpenStreetMap and Recharts
- Vitest and Zod

## Local setup

Requirements: Node.js 20+ and npm.

```bash
npm install
```

Copy `.env.example` to `.env` and set:

```dotenv
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=YOUR_SUPABASE_PUBLISHABLE_KEY
```

The legacy `VITE_SUPABASE_ANON_KEY` variable is also supported. Use only a Supabase publishable/anon key in browser code. Never put a service-role or secret key in any `VITE_*` variable or commit it. Local environment files are gitignored.

Start the app:

```bash
npm run dev
```

## Database setup

The SQL migrations in `supabase/migrations` create the initial schema, profile trigger, row-level security policies, and trip creation/join RPCs.

Review the SQL first, then link the repository to your own Supabase project and apply it:

```bash
npx supabase login
npx supabase link --project-ref YOUR_PROJECT_REF
npx supabase db push
```

Do not run migrations against a project containing important data without a backup and review. In Supabase Authentication settings, allow your local and deployed app callback URLs. For local development, add `http://localhost:5173/**`.

## Current implementation status

- React/Vite application shell and design system are scaffolded.
- Supabase client supports publishable and legacy anon keys.
- Email/password signup, login, password recovery, password update, session restoration, and protected app routes are implemented.
- Initial database schema and RLS policies are provided as SQL migrations; they must still be applied and verified in your Supabase project.
- Trip creation/join RPCs exist in the database migration. Trip UI, route collaboration, expense workflows, balances, and settlement screens remain under development.

## Validation

```bash
npm run typecheck
npm test
npm run build
```

Run these locally after installing dependencies. Do not treat an unrun check as passing.

## Security

- Keep `.env` and `.env.local` out of version control.
- Never expose Supabase service-role/secret keys in frontend code.
- RLS is enabled for all user-owned tables in the foundation migration.
- Authorization must be enforced by PostgreSQL policies/RPCs, not only React UI checks.
- Store money in integer paise and never use floating-point arithmetic for expense calculations.
