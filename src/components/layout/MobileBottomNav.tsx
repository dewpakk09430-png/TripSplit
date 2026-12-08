import { Bell, LayoutDashboard, Map, User, UserPlus } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { cn } from '@/lib/utils';

const MOBILE_ITEMS = [
  { label: 'Home', to: '/dashboard', icon: LayoutDashboard },
  { label: 'Trips', to: '/trips', icon: Map },
  { label: 'Join', to: '/join', icon: UserPlus },
  { label: 'Alerts', to: '/notifications', icon: Bell },
  { label: 'Profile', to: '/profile', icon: User },
];

export function MobileBottomNav() {
  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed inset-x-0 bottom-0 z-30 flex h-16 items-center justify-around border-t border-stroke bg-surface/95 px-2 backdrop-blur lg:hidden"
    >
      {MOBILE_ITEMS.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              cn(
                'flex flex-1 flex-col items-center justify-center gap-1 rounded-lg py-1.5 text-[11px] font-medium transition-colors',
                isActive ? 'text-navy' : 'text-ink-secondary hover:text-navy'
              )
            }
          >
            {({ isActive }) => (
              <>
                <Icon
                  className={cn(
                    'h-5 w-5',
                    isActive ? 'text-accentOrange' : 'text-ink-secondary'
                  )}
                />
                <span>{item.label}</span>
              </>
            )}
          </NavLink>
        );
      })}
    </nav>
  );
}
