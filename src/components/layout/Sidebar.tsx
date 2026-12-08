import {
  Bell,
  LayoutDashboard,
  Map,
  Settings,
  User,
  UserPlus,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { BrandLogo } from './BrandLogo';

export interface SidebarNavItem {
  label: string;
  to: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const APP_NAV_ITEMS: SidebarNavItem[] = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
  { label: 'My Trips', to: '/trips', icon: Map },
  { label: 'Join a Trip', to: '/join', icon: UserPlus },
  { label: 'Notifications', to: '/notifications', icon: Bell },
  { label: 'Profile', to: '/profile', icon: User },
  { label: 'Settings', to: '/settings', icon: Settings },
];

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
}

export function Sidebar({ collapsed, onToggleCollapse }: SidebarProps) {
  return (
    <aside
      className={cn(
        'hidden lg:flex lg:flex-col lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 border-r border-stroke bg-surface transition-all duration-200',
        collapsed ? 'lg:w-20' : 'lg:w-64'
      )}
    >
      <div className="flex h-16 items-center justify-between border-b border-stroke px-4">
        <BrandLogo to="/dashboard" compact={collapsed} />
        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-ink-secondary hover:bg-canvas hover:text-navy transition-colors"
        >
          {collapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
        </button>
      </div>

      <nav className="flex-1 space-y-1 p-3" aria-label="Main navigation">
        {APP_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-navy text-white shadow-sm'
                    : 'text-ink-secondary hover:bg-canvas hover:text-navy',
                  collapsed && 'justify-center px-2'
                )
              }
              title={collapsed ? item.label : undefined}
            >
              {({ isActive }) => (
                <>
                  <Icon
                    className={cn(
                      'h-5 w-5 shrink-0',
                      isActive ? 'text-accentOrange' : 'text-ink-secondary'
                    )}
                  />
                  {!collapsed && <span>{item.label}</span>}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {!collapsed && (
        <div className="m-3 rounded-xl border border-stroke bg-canvas p-3.5">
          <p className="text-xs font-semibold text-navy">TripSplit Workspace</p>
          <p className="mt-1 text-xs text-ink-secondary">
            Plan Together. Travel Together. Settle Smarter.
          </p>
        </div>
      )}
    </aside>
  );
}
