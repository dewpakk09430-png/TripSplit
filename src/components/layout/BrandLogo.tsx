import { Compass } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';

interface BrandLogoProps {
  to?: string;
  compact?: boolean;
  className?: string;
}

export function BrandLogo({ to = '/', compact = false, className }: BrandLogoProps) {
  return (
    <Link
      to={to}
      className={cn('inline-flex items-center gap-2.5 focus:outline-none', className)}
    >
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-navy text-white shadow-sm">
        <Compass className="h-5 w-5 text-accentOrange" />
      </div>
      {!compact && (
        <div className="flex flex-col">
          <span className="text-lg font-bold leading-none tracking-tight text-navy">
            Trip<span className="text-accentOrange">Split</span>
          </span>
          <span className="mt-0.5 text-[10px] font-medium uppercase tracking-wider text-ink-secondary">
            Plan &bull; Travel &bull; Settle
          </span>
        </div>
      )}
    </Link>
  );
}
