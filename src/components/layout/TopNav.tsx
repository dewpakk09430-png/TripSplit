import { Bell, PlusCircle, AlertCircle, LogOut } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { isSupabaseConfigured } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { BrandLogo } from './BrandLogo';

export function TopNav() {
  const { signOut, user } = useAuth();
  const navigate = useNavigate();

  async function handleSignOut() {
    try {
      await signOut();
      navigate('/login', { replace: true });
    } catch (error) {
      console.error('Unable to sign out:', error);
    }
  }

  const initials = user?.email?.slice(0, 2).toUpperCase() ?? 'TS';
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-stroke bg-surface/95 px-4 backdrop-blur lg:px-8">
      <div className="flex items-center gap-3">
        <div className="lg:hidden"><BrandLogo to="/dashboard" /></div>
        {!isSupabaseConfigured && (
          <Badge variant="accent" className="hidden sm:inline-flex items-center gap-1.5">
            <AlertCircle className="h-3.5 w-3.5" />Supabase env pending (.env)
          </Badge>
        )}
      </div>
      <div className="flex items-center gap-2 sm:gap-3">
        <Button asChild variant="accent" size="sm" className="hidden sm:inline-flex">
          <Link to="/trips"><PlusCircle className="h-4 w-4" />New Trip</Link>
        </Button>
        <Link to="/notifications" aria-label="Notifications" className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-stroke bg-surface text-ink-secondary hover:bg-canvas hover:text-navy transition-colors">
          <Bell className="h-4 w-4" />
        </Link>
        <Link to="/profile" aria-label="User Profile" className="flex items-center gap-2.5 rounded-xl border border-stroke bg-surface p-1 pr-3 hover:bg-canvas transition-colors">
          <Avatar className="h-8 w-8"><AvatarFallback>{initials}</AvatarFallback></Avatar>
          <span className="hidden max-w-36 truncate text-xs font-medium text-ink-primary sm:inline">{user?.email ?? 'Account'}</span>
        </Link>
        <Button type="button" variant="ghost" size="icon" aria-label="Sign out" title="Sign out" onClick={handleSignOut}>
          <LogOut className="h-4 w-4" />
        </Button>
      </div>
    </header>
  );
}
