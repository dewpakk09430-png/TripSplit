# TripSplit

> **Plan Together. Travel Together. Settle Smarter.**

TripSplit is a collaborative group travel planning and expense-sharing application. The intended product combines multi-stop itineraries, shared trip membership, expense splitting, balances, and settlement planning.

## Technology

- React 18, TypeScript, Vite
- Tailwind CSS, Radix UI, Lucide React
- React Router
- Supabase (PostgreSQL and Authentication)
- Leaflet / OpenStreetMap and Recharts
- Vitest and Zod

## Getting started

### Requirements

- Node.js 20 LTS or newer
- npm
- A Supabase project for backend features

### Install

```bash
npm install
```

### Configure Supabase

Copy the example environment file:

**Windows PowerShell**
```powershell
Copy-Item .env.example .env
```

**macOS / Linux**
```bash
cp .env.example .env
```

Set these values in `.env` (use the browser-safe publishable key; the legacy anon key is also supported):

```dotenv
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=YOUR_SUPABASE_PUBLISHABLE_KEY
```

Use only the Supabase publishable (or legacy anon) key in browser code. Never put a service-role or secret key in a `VITE_*` variable, commit it, or share it publicly. Local environment files are excluded by `.gitignore`.

### Run locally

```bash
npm run dev
```

### Validate

```bash
npm run typecheck
npm test
npm run build
```

## Project layout

```text
TripSplit/
├── AGENTS.md
├── src/
│   ├── components/
│   ├── context/
│   ├── hooks/
│   ├── lib/
│   ├── pages/
│   ├── services/
│   └── types/
├── supabase/
│   └── migrations/
├── .env.example
└── package.json
```

## Apply the database migration\n\nThe repository includes ordered SQL migrations under `supabase/migrations`. Install/use the Supabase CLI, link this folder to your own project, then review and apply the migrations:\n\n```bash\nnpx supabase login\nnpx supabase link --project-ref YOUR_PROJECT_REF\nnpx supabase db push\n```\n\nDo not run migrations against a project containing important data without reviewing the SQL and taking a backup first. In Supabase Authentication settings, add your local and deployed app URLs to the allowed redirect URLs (for local development: `http://localhost:5173/**`).\n\n## Implementation status

This repository is under active development. The current UI includes the landing page and initial dashboard/layout scaffolding. Authentication screens and several trip routes are still placeholders; do not treat them as working features until their flows are implemented and tested.

Database migrations, Row Level Security policies, and backend RPCs must be applied and verified in the Supabase project before production use. A configured frontend client alone does not prove that the database or authorization rules are ready.

## Security notes

- Keep `.env` and `.env.local` out of version control.
- Never expose Supabase service-role/secret keys in client-side code.
- Enable and test Row Level Security for every user-owned table.
- Enforce authorization in PostgreSQL policies and RPCs, not only in React UI checks.
- Perform currency calculations in integer paise; do not use floating-point arithmetic for money.
