import type { LucideIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { EmptyState } from '@/components/layout/EmptyState';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/button';

interface SectionPlaceholderPageProps {
  title: string;
  description: string;
  icon: LucideIcon;
}

export function SectionPlaceholderPage({
  title,
  description,
  icon,
}: SectionPlaceholderPageProps) {
  return (
    <div className="space-y-6">
      <PageHeader title={title} description={description} />
      <EmptyState
        icon={icon}
        title={`${title} module ready for implementation`}
        description="This route and layout shell are initialized with TripSplit's design system and React Router. Feature logic and Supabase integration will be connected in the next phases."
        action={
          <Button asChild variant="outline">
            <Link to="/dashboard">Back to Dashboard</Link>
          </Button>
        }
      />
    </div>
  );
}
