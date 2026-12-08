<<<<<<< HEAD
# TripSplit

> **Plan Together. Travel Together. Settle Smarter.**

TripSplit is a collaborative group travel planning and expense settlement platform built with React, Vite, TypeScript, Tailwind CSS, shadcn/ui, Supabase, Recharts, and Leaflet.

## Tech Stack

- **Frontend:** React 18, Vite, TypeScript (strict), Tailwind CSS v3, shadcn/ui (Radix UI), Lucide React, React Router v6, `@dnd-kit`
- **Backend & Database:** Supabase (PostgreSQL, Auth, Realtime, Row Level Security)
- **Data Visualization:** Recharts
- **Maps:** Leaflet + React Leaflet + OpenStreetMap
- **Validation & Testing:** Zod, Vitest

## Project Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   ```bash
   cp .env.example .env
   ```
   Populate `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` from your Supabase project settings. Never commit `.env`.

3. **Run the development server:**
   ```bash
   npm run dev
   ```

4. **Typecheck & build:**
   ```bash
   npm run typecheck
   npm run build
   ```

5. **Run unit tests:**
   ```bash
   npm test
   ```

## Folder Structure

```text
TripSplit/
├── AGENTS.md                 # Persistent project specification & engineering rules
├── README.md                 # Project setup and documentation
├── .env.example              # Environment variable template
├── supabase/migrations/      # PostgreSQL schema & RLS migrations
└── src/
    ├── components/
    │   ├── layout/           # AppShell, Sidebar, TopNav, MobileBottomNav, EmptyState
    │   ├── ui/               # Reusable shadcn/ui primitives
    │   └── ...               # Feature component folders (trips, route, expenses, etc.)
    ├── context/              # React contexts (Auth, Notifications)
    ├── hooks/                # Custom React hooks
    ├── lib/
    │   ├── finance/          # Pure TypeScript paise expense & settlement engine
    │   ├── route/            # Pure TypeScript route segment reconciliation
    │   ├── validators/       # Zod validation schemas
    │   ├── supabase.ts       # Environment-configured Supabase client
    │   └── utils.ts          # Utility helpers
    ├── pages/                # Route pages (Landing, Auth, Dashboard, Trip workspace)
    ├── services/             # Supabase data & RPC service modules
    └── types/                # Domain & Supabase database TypeScript definitions
```
=======
# TripSplit
>>>>>>> c84553129faa27b2bc0d0b560c2291c898151383
