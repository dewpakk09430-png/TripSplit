import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BrandLogo } from '@/components/layout/BrandLogo';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { isSupabaseConfigured } from '@/lib/supabase';

interface AuthPlaceholderPageProps {
  mode: 'login' | 'signup' | 'forgot-password' | 'reset-password';
}

const COPY: Record<
  AuthPlaceholderPageProps['mode'],
  { title: string; subtitle: string; cta: string }
> = {
  login: {
    title: 'Sign in to TripSplit',
    subtitle: 'Access your shared itineraries, expenses, and live settlements.',
    cta: 'Sign In',
  },
  signup: {
    title: 'Create your TripSplit account',
    subtitle: 'Start planning collaborative multi-stop group trips in minutes.',
    cta: 'Create Account',
  },
  'forgot-password': {
    title: 'Reset your password',
    subtitle: 'Enter your email address to receive a Supabase recovery link.',
    cta: 'Send Reset Link',
  },
  'reset-password': {
    title: 'Choose a new password',
    subtitle: 'Set a strong password for your TripSplit account.',
    cta: 'Update Password',
  },
};

export function AuthPlaceholderPage({ mode }: AuthPlaceholderPageProps) {
  const { title, subtitle, cta } = COPY[mode];

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-4 py-10">
      <div className="mb-8">
        <BrandLogo to="/" />
      </div>

      <Card className="w-full max-w-md shadow-elevated">
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          <CardDescription>{subtitle}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {!isSupabaseConfigured && (
            <div className="flex items-start gap-2.5 rounded-lg border border-accentOrange/30 bg-accentOrange-50 p-3 text-xs text-ink-primary">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-accentOrange-600" />
              <span>
                Authentication will connect once <code>VITE_SUPABASE_URL</code> and{' '}
                <code>VITE_SUPABASE_ANON_KEY</code> are set in <code>.env</code>.
              </span>
            </div>
          )}

          {mode === 'signup' && (
            <div className="space-y-1.5">
              <Label htmlFor="full-name">Full Name</Label>
              <Input id="full-name" type="text" placeholder="Aman Sharma" disabled />
            </div>
          )}

          {mode !== 'reset-password' && (
            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" placeholder="you@example.com" disabled />
            </div>
          )}

          {mode !== 'forgot-password' && (
            <div className="space-y-1.5">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" placeholder="••••••••" disabled />
            </div>
          )}

          <Button className="w-full" variant="accent" disabled>
            {cta} (Wired in Auth Phase)
          </Button>

          <div className="flex items-center justify-between pt-2 text-xs text-ink-secondary">
            <Link to="/" className="inline-flex items-center gap-1 hover:text-navy">
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to home
            </Link>
            {mode === 'login' ? (
              <Link to="/signup" className="font-medium text-navy hover:underline">
                Need an account?
              </Link>
            ) : (
              <Link to="/login" className="font-medium text-navy hover:underline">
                Already have an account?
              </Link>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
