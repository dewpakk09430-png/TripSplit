# AGENTS.md — TripSplit Project Instruction Manual

> **Persistent Engineering Guide & Architectural Specification**
> Read and follow this document before making any changes in every development session. Update it whenever important architectural decisions change. **Never store API keys, passwords, or secrets in this file.**

---

## 1. Complete Project Overview

**Product Name:** TripSplit
**Tagline:** *Plan Together. Travel Together. Settle Smarter.*

TripSplit is a production-grade, collaborative, multi-user group travel planning and expense settlement SaaS platform. It solves four core problems for groups of friends, families, and colleagues:
1. Planning realistic multi-stop trips with varied transportation modes between consecutive stops.
2. Collaborating in real time on a shared itinerary with role-based permissions and mid-trip member changes (late joiners and early leavers).
3. Tracking shared, partial-participation, and fixed/pre-planned expenses deterministically in integer paise.
4. Generating live running balances, spending analytics, and a mathematically minimized end-of-trip settlement plan.

### Core User Personas & Roles
- **Trip Admin (`admin`):** Creates the trip, manages trip settings & budget, generates/shares invite codes, manages member lifecycle (mark left, remove/deactivate), overrides expense participation, and closes/reopens the trip to finalize settlements.
- **Trip Member (`member`):** Views trip data, edits shared route stops and segments, adds expenses, views live balances and analytics, marks their own settlement payments as paid, and confirms settlements owed to them.

### Mandatory Demo Scenario ("Rajasthan Explorer")
- **Trip:** `Rajasthan Explorer` (INR base currency)
- **Members:** Aman (Admin, Day 1), Riya (Member, Day 1), Karan (Member, Day 1), Neha (Member, joins Day 3)
- **Route:** `Delhi` --(Train)--> `Jaipur` --(Cab)--> `Ajmer` --(Bus)--> `Pushkar` --(Bus)--> `Udaipur`
- **Expenses:** Day 1 Hotel (Aman, Riya, Karan), Day 2 Dinner (Aman, Riya, Karan), Day 3 Transport & post-join group expense (including Neha). Neha must never be automatically charged for expenses before her join timestamp.

---

## 2. Technology Stack

### Frontend
- **Framework:** React 18+ with TypeScript (strict mode)
- **Build Tool:** Vite
- **Styling:** Tailwind CSS + `shadcn/ui` (Radix UI primitives, `class-variance-authority`, `clsx`, `tailwind-merge`)
- **Icons:** `lucide-react`
- **Routing:** `react-router-dom` (v6+)
- **Drag & Drop:** `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities` (for accessible desktop + touch stop reordering)
- **Validation:** `zod` for all forms, inputs, and boundary validations

### Backend & Database
- **BaaS:** Supabase
- **Database:** PostgreSQL with SQL migrations
- **Authentication:** Supabase Auth (Email + Password, forgot/reset password)
- **Realtime:** Supabase Realtime (`postgres_changes` subscriptions + manual refresh fallback)
- **Security:** PostgreSQL Row Level Security (RLS) + `SECURITY DEFINER` helper functions + atomic RPCs

### Data Visualization & Maps
- **Charts:** `recharts` (Pie/Donut, Bar/Line, Comparison charts)
- **Maps:** `leaflet` + `react-leaflet` + OpenStreetMap tiles (free, no paid keys; manual coordinate/address entry fallback if tiles or free geocoding fail)

### Testing & Deployment
- **Testing:** `vitest` (unit tests for financial engine, eligibility logic, debt simplification, and route segment integrity)
- **Hosting:** Vercel (frontend) + Supabase (database & auth) + GitHub (source control)
- **Environment Variables:** Managed via `.env` (gitignored) and documented in `.env.example`

---

## 3. Project Architecture

```text
TripSplit/
├── AGENTS.md                        # Persistent architecture & engineering manual
├── README.md                        # Setup, features, algorithms, deployment docs
├── .env.example                     # Required environment variables template
├── package.json
├── vite.config.ts
├── vitest.config.ts
├── tailwind.config.ts
├── supabase/
│   ├── migrations/                  # Ordered PostgreSQL SQL migrations & RLS policies
│   └── seed.sql                     # Rajasthan Explorer demo data helpers
├── src/
│   ├── main.tsx
│   ├── App.tsx                      # Router & top-level providers
│   ├── index.css                    # Tailwind base & TripSplit design tokens
│   ├── types/
│   │   ├── database.ts              # Supabase table row/insert/update types
│   │   └── domain.ts                # Application domain models & enums
│   ├── lib/
│   │   ├── supabase.ts              # Supabase client & env validation
│   │   ├── utils.ts                 # UI class helpers, date/timezone helpers
│   │   ├── finance/                 # PURE TypeScript financial engine (NO React!)
│   │   │   ├── currency.ts          # Paise <-> Rupees conversion & formatting
│   │   │   ├── splitting.ts         # Equal & exact split calculators
│   │   │   ├── eligibility.ts       # Late-joiner & early-leaver eligibility rules
│   │   │   ├── balances.ts          # Running paid, consumed, net balance engine
│   │   │   ├── settlement.ts        # Exact backtracking + greedy debt simplification
│   │   │   └── __tests__/           # Comprehensive Vitest unit test suites
│   │   ├── route/                   # Pure route ordering & segment rebuild helpers
│   │   │   ├── segments.ts          # Segment reconciliation on add/insert/delete/reorder
│   │   │   └── __tests__/
│   │   └── validators/              # Zod schemas for auth, trips, stops, expenses
│   ├── services/                    # Database & Supabase RPC service modules
│   │   ├── authService.ts
│   │   ├── tripService.ts
│   │   ├── memberService.ts
│   │   ├── routeService.ts
│   │   ├── expenseService.ts
│   │   ├── settlementService.ts
│   │   ├── notificationService.ts
│   │   ├── analyticsService.ts
│   │   └── extraService.ts          # Budget, polls, CSV/PDF export, optional AI suggestions
│   ├── hooks/                       # Custom React hooks (useAuth, useTripRealtime, etc.)
│   ├── context/                     # AuthContext, Toast/Notification state
│   ├── components/
│   │   ├── ui/                      # shadcn/ui base primitives
│   │   ├── layout/                  # Sidebar, TopNav, MobileBottomNav, AuthGuard
│   │   ├── landing/                 # Hero visual, feature cards, steps
│   │   ├── trips/                   # Create trip wizard, trip cards, invite modal
│   │   ├── route/                   # Stop cards, segment mode selector, Leaflet map
│   │   ├── expenses/                # Expense modal, split editor, filter bar
│   │   ├── settlement/              # Balance table, settlement cards, export tools
│   │   └── analytics/               # Recharts dashboards & KPI cards
│   └── pages/
│       ├── LandingPage.tsx
│       ├── auth/                    # Login, Signup, ForgotPassword, ResetPassword
│       ├── dashboard/               # DashboardPage, MyTripsPage, JoinTripPage, Profile, Settings, Notifications
│       └── trip/                    # TripOverview, RoutePlanner, Expenses, Balances, Settlement, Analytics, Members
```

### Route Map
- `/` — Marketing Landing Page
- `/login`, `/signup`, `/forgot-password`, `/reset-password` — Authentication
- `/dashboard` — Authenticated User Dashboard
- `/trips` — My Trips List
- `/join`, `/join/:inviteCode` — Join a Trip via link or code
- `/notifications` — In-App Notifications Center
- `/profile`, `/settings` — User Profile & Preferences
- `/trips/:tripId` — Trip Overview (plus optional budget & polls summary)
- `/trips/:tripId/route` — Multi-Stop Route Planner & Interactive Map
- `/trips/:tripId/expenses` — Expense Tracker & Fixed Costs
- `/trips/:tripId/balances` — Live Running Balances
- `/trips/:tripId/settlement` — Final Settlement & Report Export
- `/trips/:tripId/analytics` — Spending Analytics Dashboard
- `/trips/:tripId/members` — Member Management & Trip Settings

---

## 4. UI/UX Design Guidelines

### Color Palette (Strict Design Tokens)
| Token | Hex | Usage |
|---|---|---|
| Primary Navy | `#17154D` | Brand identity, primary headers, sidebar active states, primary buttons |
| Secondary Navy | `#252269` | Hover states, secondary containers, deep accents |
| Accent Orange | `#FF8A36` | Primary CTAs, highlights, key action buttons, active indicators |
| Background | `#F7F8FC` | App canvas background |
| Card Background | `#FFFFFF` | Elevated cards, modals, panels |
| Primary Text | `#20213A` | Headings, body text, primary numbers |
| Secondary Text | `#777B91` | Subtitles, metadata, timestamps, muted labels |
| Success | `#16A36A` | Positive balances ("to receive"), confirmed settlements, success toasts |
| Danger | `#E45151` | Negative balances ("owes"), destructive actions, validation errors |
| Border | `#E8E9F0` | Subtle 1px dividers, card borders, table lines |

### Typography & Layout Rules
- **Font Family:** `Inter`, system-ui, -apple-system, sans-serif. Use `tabular-nums` for all monetary amounts, timestamps, and tables.
- **Visual Style:** Clean commercial SaaS dashboard. Rounded cards (`12px` / `rounded-xl`), subtle shadows, generous consistent spacing, crisp empty states, skeleton loaders during async fetches, and clear inline validation + toast notifications.
- **Avoid:** Excessive gradients, neon/rainbow colors, oversized buttons, cluttered dashboards, fake/static buttons, or placeholder data masquerading as live DB records.
- **Responsive Layout:**
  - **Desktop (`>= 1024px`):** Fixed/collapsible left sidebar + top header with user profile & notifications bell + spacious workspace.
  - **Mobile (`< 1024px`):** Mobile header + bottom navigation bar for primary views + vertically stacked cards + touch-friendly quick expense entry and stop controls.

---

## 5. Database Conventions

All tables live in PostgreSQL (`public` schema) via Supabase migrations. Use `uuid` primary keys (`gen_random_uuid()`), `timestamptz` for all timestamps (stored in UTC), and `bigint` / `integer` (`amount_paise`, `share_paise`) for all currency values — **never `float` or `numeric` for runtime expense math**.

### Core Tables
1. **`profiles`**
   - `id` (`uuid` PK referencing `auth.users(id)` ON DELETE CASCADE)
   - `full_name` (`text` NOT NULL)
   - `email` (`text` NOT NULL)
   - `avatar_url` (`text` nullable)
   - `created_at` (`timestamptz` DEFAULT `now()`)
2. **`trips`**
   - `id` (`uuid` PK)
   - `name` (`text` NOT NULL)
   - `description` (`text` nullable)
   - `origin` (`text` NOT NULL)
   - `destination` (`text` NOT NULL)
   - `start_date` (`date` NOT NULL)
   - `end_date` (`date` NOT NULL, CHECK `end_date >= start_date`)
   - `base_currency` (`text` NOT NULL DEFAULT `'INR'`)
   - `cover_image_url` (`text` nullable)
   - `admin_id` (`uuid` NOT NULL REFERENCES `profiles(id)`)
   - `invite_code` (`text` UNIQUE NOT NULL)
   - `status` (`text` NOT NULL DEFAULT `'active'` CHECK `status IN ('planning', 'active', 'completed')`)
   - `budget_paise` (`bigint` nullable CHECK `budget_paise >= 0`)
   - `is_demo` (`boolean` NOT NULL DEFAULT `false`)
   - `created_at` (`timestamptz` DEFAULT `now()`)
   - `updated_at` (`timestamptz` DEFAULT `now()`)
3. **`trip_members`**
   - `id` (`uuid` PK)
   - `trip_id` (`uuid` NOT NULL REFERENCES `trips(id)` ON DELETE CASCADE)
   - `user_id` (`uuid` NOT NULL REFERENCES `profiles(id)` ON DELETE CASCADE)
   - `role` (`text` NOT NULL DEFAULT `'member'` CHECK `role IN ('admin', 'member')`)
   - `joined_at` (`timestamptz` NOT NULL DEFAULT `now()`)
   - `left_at` (`timestamptz` nullable)
   - `status` (`text` NOT NULL DEFAULT `'active'` CHECK `status IN ('active', 'left', 'removed')`)
   - UNIQUE(`trip_id`, `user_id`) — prevents duplicate memberships.
4. **`stops`**
   - `id` (`uuid` PK)
   - `trip_id` (`uuid` NOT NULL REFERENCES `trips(id)` ON DELETE CASCADE)
   - `name` (`text` NOT NULL)
   - `address` (`text` nullable)
   - `latitude` (`double precision` nullable)
   - `longitude` (`double precision` nullable)
   - `arrival_time` (`timestamptz` nullable)
   - `departure_time` (`timestamptz` nullable)
   - `duration_minutes` (`integer` nullable CHECK `duration_minutes >= 0`)
   - `notes` (`text` nullable)
   - `position` (`integer` NOT NULL CHECK `position >= 0`)
   - `updated_at` (`timestamptz` DEFAULT `now()`)
   - UNIQUE(`trip_id`, `position`) DEFERRABLE INITIALLY DEFERRED (allows atomic reordering without collision).
5. **`route_segments`**
   - `id` (`uuid` PK)
   - `trip_id` (`uuid` NOT NULL REFERENCES `trips(id)` ON DELETE CASCADE)
   - `from_stop_id` (`uuid` NOT NULL REFERENCES `stops(id)` ON DELETE CASCADE)
   - `to_stop_id` (`uuid` NOT NULL REFERENCES `stops(id)` ON DELETE CASCADE)
   - `transport_mode` (`text` NOT NULL DEFAULT `'car'` CHECK `transport_mode IN ('car', 'bus', 'train', 'flight', 'bike', 'walking')`)
   - `distance_km` (`numeric(8,2)` nullable)
   - `estimated_duration_minutes` (`integer` nullable)
   - `notes` (`text` nullable)
   - `updated_at` (`timestamptz` DEFAULT `now()`)
   - CHECK(`from_stop_id <> to_stop_id`), UNIQUE(`trip_id`, `from_stop_id`, `to_stop_id`).
6. **`expenses`**
   - `id` (`uuid` PK)
   - `trip_id` (`uuid` NOT NULL REFERENCES `trips(id)` ON DELETE CASCADE)
   - `title` (`text` NOT NULL)
   - `amount_paise` (`bigint` NOT NULL CHECK `amount_paise > 0`)
   - `category` (`text` NOT NULL CHECK `category IN ('stay', 'food', 'transport', 'activities', 'shopping', 'other')`)
   - `expense_time` (`timestamptz` NOT NULL)
   - `paid_by` (`uuid` NOT NULL REFERENCES `profiles(id)`)
   - `split_type` (`text` NOT NULL CHECK `split_type IN ('equal', 'exact')`)
   - `is_fixed` (`boolean` NOT NULL DEFAULT `false`)
   - `payment_status` (`text` NOT NULL DEFAULT `'paid'` CHECK `payment_status IN ('paid', 'pending')`)
   - `receipt_url` (`text` nullable)
   - `notes` (`text` nullable)
   - `version` (`integer` NOT NULL DEFAULT `1`) — optimistic concurrency control
   - `created_by` (`uuid` NOT NULL REFERENCES `profiles(id)`)
   - `created_at` (`timestamptz` DEFAULT `now()`)
   - `updated_at` (`timestamptz` DEFAULT `now()`)
7. **`expense_splits`**
   - `id` (`uuid` PK)
   - `expense_id` (`uuid` NOT NULL REFERENCES `expenses(id)` ON DELETE CASCADE)
   - `user_id` (`uuid` NOT NULL REFERENCES `profiles(id)`)
   - `share_paise` (`bigint` NOT NULL CHECK `share_paise >= 0`)
   - UNIQUE(`expense_id`, `user_id`).
8. **`settlements`**
   - `id` (`uuid` PK)
   - `trip_id` (`uuid` NOT NULL REFERENCES `trips(id)` ON DELETE CASCADE)
   - `from_user_id` (`uuid` NOT NULL REFERENCES `profiles(id)`)
   - `to_user_id` (`uuid` NOT NULL REFERENCES `profiles(id)`)
   - `amount_paise` (`bigint` NOT NULL CHECK `amount_paise > 0`)
   - `status` (`text` NOT NULL DEFAULT `'pending'` CHECK `status IN ('pending', 'marked_paid', 'confirmed')`)
   - `marked_paid_at` (`timestamptz` nullable)
   - `confirmed_at` (`timestamptz` nullable)
   - `created_at` (`timestamptz` DEFAULT `now()`)
   - CHECK(`from_user_id <> to_user_id`).
9. **`notifications`**
   - `id` (`uuid` PK)
   - `user_id` (`uuid` NOT NULL REFERENCES `profiles(id)` ON DELETE CASCADE)
   - `trip_id` (`uuid` nullable REFERENCES `trips(id)` ON DELETE CASCADE)
   - `title` (`text` NOT NULL)
   - `message` (`text` NOT NULL)
   - `type` (`text` NOT NULL DEFAULT `'info'`)
   - `is_read` (`boolean` NOT NULL DEFAULT `false`)
   - `created_at` (`timestamptz` DEFAULT `now()`)
10. **Optional Extra Tables (Phase 6):** `trip_polls` and `poll_votes` for group decision voting.

### Indexing & Concurrency Rules
- Index foreign keys: `trip_members(trip_id, user_id)`, `stops(trip_id, position)`, `route_segments(trip_id)`, `expenses(trip_id, expense_time DESC)`, `expense_splits(expense_id)`, `settlements(trip_id)`, `notifications(user_id, is_read, created_at DESC)`.
- **Atomic RPCs:** Use PostgreSQL `SECURITY INVOKER`/`SECURITY DEFINER` RPCs for multi-table writes:
  - `create_trip_with_stops(...)`: creates trip + admin member + initial origin/destination stops + initial segment atomically.
  - `join_trip_by_invite_code(code)`: validates code, prevents duplicate membership, records `joined_at = now()`, emits notification.
  - `upsert_expense_with_splits(...)`: verifies total `sum(share_paise) == amount_paise`, checks `expected_version` on updates (raising a conflict error if stale), and updates `expenses` + `expense_splits` in one transaction.
  - `sync_trip_route(...)`: updates stop positions, inserts/deletes stops, and reconciles `route_segments` atomically so no orphaned or invalid stop-pair edges remain.
  - `close_trip_and_save_settlements(...)`: admin-only; marks trip `completed` and persists calculated settlement rows atomically.

---

## 6. Supabase Security and RLS Requirements

1. **Zero Trust Frontend:** Never rely solely on frontend role checks. All access control is enforced by PostgreSQL RLS policies and server-side RPC authorization checks.
2. **RLS Enabled Everywhere:** Enable `ALTER TABLE ... ENABLE ROW LEVEL SECURITY;` on every table in `public`.
3. **Recursion-Safe Membership Helpers:**
   - `public.is_trip_member(p_trip_id uuid)` -> `SECURITY DEFINER` checking `EXISTS (SELECT 1 FROM trip_members WHERE trip_id = p_trip_id AND user_id = auth.uid() AND status IN ('active', 'left'))`. (Removed users lose access; left users retain read access to settled/historical trips they participated in, or active-only for mutations.)
   - `public.is_active_trip_member(p_trip_id uuid)` -> `status = 'active'`.
   - `public.is_trip_admin(p_trip_id uuid)` -> `role = 'admin' AND status = 'active'`.
4. **Access Matrix:**
   - `profiles`: Users can read profiles of people sharing a trip with them (plus their own); users can only insert/update their own profile.
   - `trips`: Selectable by trip members (or `is_demo = true` read-only demo preview if explicitly designed, never leaking private trips). Insertable by authenticated users (`admin_id = auth.uid()`). Updatable/deletable only by trip admin.
   - `trip_members`: Selectable by trip members. Self-insert allowed only via validated `join_trip_by_invite_code` RPC (or admin). Updates/deletes only by trip admin.
   - `stops` & `route_segments`: Selectable by trip members; insert/update/delete by active trip members (when trip is not `completed`).
   - `expenses` & `expense_splits`: Selectable by trip members; insertable by active trip members (with admin override enforced on historical participation adjustments if restricted, or validated in RPC); editable/deletable by expense creator or trip admin (when trip is not `completed`).
   - `settlements`: Selectable by trip members; created/regenerated only by trip admin on trip close; `status` transition `pending -> marked_paid` allowed for `from_user_id` or admin; `-> confirmed` allowed only for `to_user_id` or trip admin.
   - `notifications`: Selectable and updatable (`is_read`) strictly by `user_id = auth.uid()`.

---

## 7. Financial Calculation Rules

1. **Deterministic Code Only:** Never use an LLM or AI to compute splits, balances, totals, or settlements.
2. **Integer Paise Representation:** All monetary math operates on integer paise (`1 INR = 100 paise`). Convert user decimal input once at the form boundary (`Math.round(Number(val) * 100)`), validate against `Number.isSafeInteger`, and format back only at the presentation layer.
3. **Equal Split (`distributeEqualPaise`):**
   - Given `totalPaise > 0` and `n` ordered participant IDs (`n >= 1`):
   - `baseShare = Math.floor(totalPaise / n)`
   - `remainder = totalPaise % n`
   - First `remainder` participants receive `baseShare + 1`; remaining `n - remainder` receive `baseShare`.
   - **Invariant:** `sum(shares) === totalPaise` always.
   - Example: `100000` paise (`₹1,000.00`) across 3 participants -> `[33334, 33333, 33333]` (`₹333.34, ₹333.33, ₹333.33`).
   - Example: `10000` paise (`₹100.00`) across 3 participants -> `[3334, 3333, 3333]` (`₹33.34, ₹33.33, ₹33.33`).
4. **Exact Split (`validateExactSplits`):**
   - Every selected participant has an explicit integer `sharePaise >= 0`.
   - **Invariant:** `sum(shares) === totalPaise`. Reject any mismatch with a clear error message showing the delta.
5. **Fixed / Pre-Planned Expenses:**
   - Stored with `is_fixed = true`, `payment_status IN ('paid', 'pending')`, and explicit `expense_splits`.
   - Included in balances once `payment_status === 'paid'` (or clearly toggled/separated as "Pending Pre-Planned Commitments" vs "Settled Paid Expenses" — specifically: paid fixed expenses count toward live balances; pending fixed expenses are displayed clearly as upcoming obligations without falsely crediting someone who hasn't paid yet).
6. **Live Balance Formula (`calculateMemberBalances`):**
   - For each expense (with `payment_status === 'paid'`):
     - Add `expense.amountPaise` to `paid[expense.paidBy]`.
     - For each split: add `split.sharePaise` to `consumed[split.userId]`.
   - For every member: `netPaise = paidPaise - consumedPaise`.
   - `netPaise > 0` -> Creditor (to receive); `netPaise < 0` -> Debtor (owes); `netPaise === 0` -> Settled.
   - If the payer is also a participant, their own share increases `consumed` and decreases `net` by that share automatically, so they never owe themselves.
   - **Invariant:** `sum(all member netPaise) === 0` always.

---

## 8. Late-Joiner and Early-Leaver Logic

1. **Timestamps:**
   - Every `trip_members` record stores `joined_at` (`timestamptz`) and nullable `left_at` (`timestamptz`).
   - Every `expenses` record stores `expense_time` (`timestamptz`) and explicit `expense_splits` rows.
2. **Default Eligibility Rule (`isMemberEligibleForExpense`):**
   - A member is eligible by default for an expense at `expenseTime` if and only if:
     ```ts
     member.joinedAt.getTime() <= expenseTime.getTime() &&
     (member.leftAt === null || expenseTime.getTime() < member.leftAt.getTime()) &&
     member.status !== 'removed'
     ```
   - All comparisons must normalize timestamps to UTC epoch milliseconds (`Date.getTime()` / ISO-8601 UTC strings).
3. **Historical Immutability:**
   - When a new member joins mid-trip or an active member is marked as left, **never retroactively mutate existing `expense_splits`**. Because every expense persists its explicit participant list and `share_paise`, historical balances remain 100% consistent.
4. **Admin Override:**
   - When creating or editing an expense, the UI pre-selects only eligible members by default.
   - Trip Admins have an explicit **"Override Eligibility (Include Ineligible Members)"** control allowing them to explicitly include a late joiner in an earlier expense or an early leaver in a later expense.
   - Non-admin members can only select from eligible participants for standard expenses.

---

## 9. Settlement Algorithm Requirements

1. **Input:** Map/list of member `netPaise` balances where `sum(netPaise) === 0`.
2. **Preprocessing:**
   - Filter out members with `netPaise === 0`.
   - Partition into **creditors** (`net > 0`) and **debtors** (`net < 0`, stored as positive owed magnitude).
   - If empty, return `[]`.
3. **Exact Minimum-Transaction Solver (Small/Typical Groups, `N <= 12` non-zero balances):**
   - Use backtracking (with exact-match pruning first: any debtor/creditor pair with equal magnitudes settles directly in 1 transaction, reducing search space) to find the settlement plan with the **minimum possible number of transactions**.
   - Handles circular debts (`A -> B -> C -> A` nets to `0` transactions; `A: +500, B: 0, C: -500` settles in 1 transaction) and multi-way subset matches.
4. **Deterministic Greedy Fallback (`N > 12` non-zero balances):**
   - Sort creditors descending by remaining balance (tie-break by `userId`), sort debtors descending by remaining owed amount (tie-break by `userId`).
   - Match largest debtor with largest creditor for `min(debt, credit)`, subtract, and advance until all balances reach `0`.
5. **Hard Invariants (Verified in Tests & Runtime Assertions):**
   - `fromUserId !== toUserId` (zero self-payments).
   - Every `amountPaise > 0` integer.
   - Applying all settlement transfers brings every member's net balance to exactly `0`.
   - Total settled equals total positive credit (`sum(creditors)`).
6. **Workflow:**
   - Persisted in `settlements` when Admin closes the trip.
   - Never auto-completed: debtor marks payment as `marked_paid`; recipient or Admin confirms -> `confirmed`.

---

## 10. Coding Conventions

- **TypeScript Strictness:** No `any` types unless strictly unavoidable and documented; prefer explicit interfaces and Zod-inferred types.
- **Separation of Concerns:** Keep `src/lib/finance/` and `src/lib/route/` 100% framework-agnostic pure TypeScript (no React, no Supabase imports).
- **Small, Focused Modules:** Extract shared helpers rather than duplicating logic. Use early returns and shallow nesting.
- **Error Handling:** Wrap all Supabase calls in structured service functions returning typed results or throwing descriptive errors; handle network drops, invalid invite codes, missing env vars, empty states, and concurrency conflicts (`version` mismatch) gracefully in UI.
- **Security Hygiene:** Never commit `.env` or secrets. All public client config uses `VITE_*` prefixes and `.env.example`.
- **Documentation Integrity:** Add concise JSDoc/docstrings on exported functions, algorithms, and database services explaining the *why* and invariants.

---

## 11. Testing Requirements

Automated Vitest unit tests (`npm test` / `npx vitest run`) are mandatory for `src/lib/finance/` and `src/lib/route/`.

### Required Test Cases (Minimum)
1. Three people split `₹100` (`10000` paise) equally -> `3334, 3333, 3333`, sum = `10000`.
2. Exact split amounts (valid match & rejection on mismatch).
3. Payer also participates in the expense (self-share not owed to self).
4. Expense shared by only a subset of trip members (unselected members unaffected).
5. Late joiner excluded from earlier expenses by default.
6. Early leaver excluded from later expenses by default.
7. Admin explicitly overrides eligibility to include a late joiner in an earlier expense.
8. Fixed/pre-planned expense with predefined participants (paid vs pending impact on balances).
9. Multiple creditors and multiple debtors.
10. Circular debt relationships (`A -> B -> C -> A` simplifies cleanly).
11. Zero balances (ignored, no zero-rupee transactions).
12. Rounding and paise accuracy across odd totals (`₹1`, `₹10`, `₹1,000`, `7` members).
13. Concurrent modification conflict detection (optimistic `version` mismatch check).
14. Inserting a stop between two existing stops updates order and rebuilds `route_segments` without stale edges.
15. Changing transportation mode between two consecutive stops preserves other segments and updates target segment.

### Verification Invariants
- `sum(expense_splits.share_paise) === expense.amount_paise`
- `sum(all member net balances) === 0`
- Settlement plan brings every balance to `0` with zero self-payments
- RLS tests/checks confirm unauthorized users cannot read or mutate private trips

---

## 12. Phased Implementation Roadmap

1. **Phase 1 — Foundation, Design System & Database Schema:** Scaffold Vite + React + TS + Tailwind + shadcn/ui, `.env.example`, design tokens, SQL migrations, RLS policies, atomic RPCs, and Rajasthan Explorer seed helpers.
2. **Phase 2 — Pure Financial & Route Engine + Unit Tests:** Build `src/lib/finance/` & `src/lib/route/` and pass all 15+ Vitest test scenarios.
3. **Phase 3 — Auth, Landing Page & Dashboard:** Marketing Landing Page, Supabase Auth flows, Protected App Shell (Desktop Sidebar + Mobile Bottom Nav), Dashboard stats, Create Trip Wizard, Join Trip via link/code, Demo Trip loader.
4. **Phase 4 — Members & Multi-Stop Route Planner:** Members page (roles, left/remove, invite link), Drag-and-Drop Route Planner (`@dnd-kit`), independent transport modes, Leaflet + OpenStreetMap view with manual fallback.
5. **Phase 5 — Expense Engine, Balances & Final Settlement:** Add/Edit/Delete Expenses (Equal, Exact, Fixed, Late-Joiner/Early-Leaver auto-filter + Admin override), Live Balances page, Final Settlement Engine & mark-paid/confirm flow.
6. **Phase 6 — Analytics, Realtime, Notifications & Extra Features:** Recharts analytics, Supabase Realtime subscriptions + fallback, Notification panel, Group Budget (80% warning), Group Voting Polls, CSV/PDF export, optional AI Travel Suggestions.
7. **Phase 7 — QA, Responsive Polish, README & Deployment Prep:** Full end-to-end walkthrough, production build verification, complete `README.md`, Vercel deployment instructions.
