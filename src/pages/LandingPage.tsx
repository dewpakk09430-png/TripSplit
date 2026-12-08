import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  MapPin,
  Receipt,
  RefreshCw,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { BrandLogo } from '@/components/layout/BrandLogo';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

const FEATURES = [
  {
    icon: Users,
    title: 'Collaborative Trip Planning',
    description:
      'Invite friends via code or link, manage Admin and Member roles, and track mid-trip joiners or early leavers.',
  },
  {
    icon: MapPin,
    title: 'Multi-Stop Route Builder',
    description:
      'Build Origin → Stops → Destination routes with drag-and-drop ordering, independent travel modes, and interactive maps.',
  },
  {
    icon: Receipt,
    title: 'Smart Expense Splitting',
    description:
      'Split equally with exact integer-paise rounding or custom amounts, including fixed pre-planned bookings.',
  },
  {
    icon: RefreshCw,
    title: 'Real-Time Group Updates',
    description:
      'Synchronize stops, expenses, and running balances across every group member via Supabase Realtime.',
  },
  {
    icon: CheckCircle2,
    title: 'Automatic Debt Settlement',
    description:
      'Minimize end-of-trip transactions deterministically so circular debts resolve cleanly in fewer payments.',
  },
  {
    icon: BarChart3,
    title: 'Trip Spending Analytics',
    description:
      'Visualize category breakdowns, day-wise spending trends, and individual paid vs. consumed comparisons.',
  },
];

const STEPS = [
  {
    step: '01',
    title: 'Create or join a trip',
    description:
      'Start a trip with dates and currency, or join an ongoing journey with a shareable invite link.',
  },
  {
    step: '02',
    title: 'Plan routes and track expenses',
    description:
      'Map every stop and transport mode while logging shared, partial, or fixed group expenses.',
  },
  {
    step: '03',
    title: 'Settle expenses automatically',
    description:
      'Close the trip to generate a fair, minimized settlement plan and confirm payments effortlessly.',
  },
];

export function LandingPage() {
  return (
    <div className="min-h-screen bg-canvas text-ink-primary">
      <header className="sticky top-0 z-30 border-b border-stroke bg-surface/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <BrandLogo to="/" />
          <nav className="hidden items-center gap-7 text-sm font-medium text-ink-secondary md:flex">
            <a href="#features" className="hover:text-navy transition-colors">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-navy transition-colors">
              How it works
            </a>
            <a href="#about" className="hover:text-navy transition-colors">
              About
            </a>
          </nav>
          <div className="flex items-center gap-2.5">
            <Button asChild variant="ghost" size="sm">
              <Link to="/login">Login</Link>
            </Button>
            <Button asChild variant="accent" size="sm">
              <Link to="/signup">Get Started</Link>
            </Button>
          </div>
        </div>
      </header>

      <main>
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div>
              <Badge variant="accent" className="mb-4">
                Plan Together. Travel Together. Settle Smarter.
              </Badge>
              <h1 className="text-4xl font-extrabold tracking-tight text-navy sm:text-5xl">
                Every Journey Has a Story. Every Expense Has a Solution.
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-ink-secondary sm:text-lg">
                Plan unforgettable trips together, manage shared expenses effortlessly,
                and settle everything fairly. One platform for your entire group
                journey.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Button asChild variant="accent" size="lg">
                  <Link to="/dashboard">
                    Create Your Trip
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button asChild variant="outline" size="lg">
                  <Link to="/join">Join a Trip</Link>
                </Button>
              </div>
            </div>

            <Card className="overflow-hidden border-stroke bg-surface p-6 shadow-elevated">
              <div className="rounded-xl bg-navy p-6 text-white">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-navy-200">
                      Multi-Stop Itinerary Preview
                    </p>
                    <h2 className="mt-1 text-xl font-bold">
                      Group Journey Architecture
                    </h2>
                  </div>
                  <Badge variant="accent">INR &bull; Live Sync</Badge>
                </div>

                <div className="mt-6 space-y-3">
                  {[
                    { city: 'Origin Stop', mode: 'Train / Cab / Bus / Flight' },
                    { city: 'Intermediate Stops', mode: 'Drag & Drop Reordering' },
                    { city: 'Destination', mode: 'Minimized Final Settlement' },
                  ].map((item, idx) => (
                    <div
                      key={item.city}
                      className="flex items-center justify-between rounded-lg bg-navy-500/80 px-4 py-3"
                    >
                      <div className="flex items-center gap-3">
                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-accentOrange text-xs font-bold text-white">
                          {idx + 1}
                        </span>
                        <span className="text-sm font-medium">{item.city}</span>
                      </div>
                      <span className="text-xs text-navy-100">{item.mode}</span>
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          </div>
        </section>

        <section id="features" className="border-t border-stroke bg-surface py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold uppercase tracking-wider text-accentOrange">
                Features
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-navy">
                Built for real-world group travel
              </h2>
            </div>

            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((feature) => {
                const Icon = feature.icon;
                return (
                  <Card key={feature.title} className="transition-shadow hover:shadow-elevated">
                    <CardContent className="p-6">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy-50 text-navy">
                        <Icon className="h-5 w-5" />
                      </div>
                      <h3 className="mt-4 text-base font-semibold text-ink-primary">
                        {feature.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                        {feature.description}
                      </p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>

        <section id="how-it-works" className="py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold uppercase tracking-wider text-accentOrange">
                How it works
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-navy">
                Three steps from kickoff to settlement
              </h2>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {STEPS.map((item) => (
                <Card key={item.step}>
                  <CardContent className="p-6">
                    <span className="text-2xl font-extrabold text-accentOrange">
                      {item.step}
                    </span>
                    <h3 className="mt-3 text-lg font-semibold text-ink-primary">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                      {item.description}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section id="about" className="border-t border-stroke bg-surface py-12">
          <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
            <div>
              <h3 className="text-xl font-bold text-navy">
                Ready to plan your next group trip?
              </h3>
              <p className="mt-1 text-sm text-ink-secondary">
                Deterministic paise math, late-joiner fairness, and collaborative itineraries.
              </p>
            </div>
            <Button asChild variant="default">
              <Link to="/dashboard">Open Workspace</Link>
            </Button>
          </div>
        </section>
      </main>

      <footer className="border-t border-stroke bg-canvas py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-xs text-ink-secondary sm:flex-row sm:px-6 lg:px-8">
          <BrandLogo to="/" />
          <p>TripSplit &mdash; Plan Together. Travel Together. Settle Smarter.</p>
          <div className="flex items-center gap-4">
            <Link to="/login" className="hover:text-navy">
              Login
            </Link>
            <Link to="/signup" className="hover:text-navy">
              Sign Up
            </Link>
            <Link to="/dashboard" className="hover:text-navy">
              Dashboard
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
