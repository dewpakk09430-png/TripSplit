import { CheckCircle2, Compass, PlusCircle, Receipt, Route, UserPlus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { EmptyState } from '@/components/layout/EmptyState';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { isSupabaseConfigured } from '@/lib/supabase';

const STAT_ITEMS = [
  { label: 'Total Trips', value: '0', icon: Compass },
  { label: 'Ongoing Trips', value: '0', icon: Route },
  { label: 'Completed Trips', value: '0', icon: CheckCircle2 },
  { label: 'Total Expenses Across Trips', value: '₹0.00', icon: Receipt },
];

export function DashboardPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Welcome back"
        description="Your journeys, plans, and shared expenses in one place."
        actions={
          <>
            <Button asChild variant="outline">
              <Link to="/join">
                <UserPlus className="h-4 w-4" />
                Join Trip
              </Link>
            </Button>
            <Button asChild variant="accent">
              <Link to="/trips">
                <PlusCircle className="h-4 w-4" />
                Create Trip
              </Link>
            </Button>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {STAT_ITEMS.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label}>
              <CardContent className="flex items-center justify-between p-5">
                <div>
                  <p className="text-xs font-medium text-ink-secondary">{stat.label}</p>
                  <p className="mt-1.5 text-2xl font-bold tabular-nums text-navy">
                    {stat.value}
                  </p>
                </div>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy-50 text-navy">
                  <Icon className="h-5 w-5" />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <EmptyState
        icon={Compass}
        title={
          isSupabaseConfigured
            ? 'No trips yet'
            : 'Workspace initialized — connect Supabase to load live trips'
        }
        description={
          isSupabaseConfigured
            ? 'Create your first multi-stop trip or join an existing group using an invitation code.'
            : 'Copy .env.example to .env and configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY. Database tables, RLS, and live trip flows will be wired in upcoming phases.'
        }
        action={
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <Button asChild variant="accent">
              <Link to="/trips">Create Trip</Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/join">Join Trip</Link>
            </Button>
          </div>
        }
      />
    </div>
  );
}
