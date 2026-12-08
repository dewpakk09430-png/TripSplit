import { useState, type FormEvent } from 'react';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { BrandLogo } from '@/components/layout/BrandLogo';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { isSupabaseConfigured, requireSupabase } from '@/lib/supabase';

type AuthMode = 'login' | 'signup' | 'forgot-password' | 'reset-password';
interface AuthPageProps { mode: AuthMode }

const COPY: Record<AuthMode, { title: string; subtitle: string; cta: string }> = {
  login: { title: 'Sign in to TripSplit', subtitle: 'Access your shared itineraries, expenses, and live settlements.', cta: 'Sign In' },
  signup: { title: 'Create your TripSplit account', subtitle: 'Start planning collaborative multi-stop group trips in minutes.', cta: 'Create Account' },
  'forgot-password': { title: 'Reset your password', subtitle: 'Enter your email address to receive a secure recovery link.', cta: 'Send Reset Link' },
  'reset-password': { title: 'Choose a new password', subtitle: 'Set a strong password for your TripSplit account.', cta: 'Update Password' },
};

export function AuthPage({ mode }: AuthPageProps) {
  const { title, subtitle, cta } = COPY[mode];
  const navigate = useNavigate();
  const location = useLocation();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setMessage('');
    if (!isSupabaseConfigured) {
      setError('Supabase is not configured. Add your project URL and publishable/anon key to .env, then restart the dev server.');
      return;
    }
    if (mode === 'signup' && fullName.trim().length < 2) {
      setError('Please enter your full name (at least 2 characters).');
      return;
    }
    if ((mode === 'signup' || mode === 'reset-password') && password.length < 8) {
      setError('Your password must be at least 8 characters.');
      return;
    }

    setBusy(true);
    try {
      const client = requireSupabase();
      if (mode === 'login') {
        const { error: authError } = await client.auth.signInWithPassword({ email: email.trim(), password });
        if (authError) throw authError;
        const destination = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname ?? '/dashboard';
        navigate(destination, { replace: true });
      } else if (mode === 'signup') {
        const { data, error: authError } = await client.auth.signUp({
          email: email.trim(),
          password,
          options: { data: { full_name: fullName.trim() }, emailRedirectTo: `${window.location.origin}/dashboard` },
        });
        if (authError) throw authError;
        if (data.session) navigate('/dashboard', { replace: true });
        else setMessage('Account created. Check your email to confirm your address, then sign in.');
      } else if (mode === 'forgot-password') {
        const { error: authError } = await client.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (authError) throw authError;
        setMessage('If an account exists for that email, a password reset link has been sent.');
      } else {
        const { error: authError } = await client.auth.updateUser({ password });
        if (authError) throw authError;
        setMessage('Password updated successfully. You can now continue to your dashboard.');
        navigate('/dashboard', { replace: true });
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-4 py-10">
      <div className="mb-8"><BrandLogo to="/" /></div>
      <Card className="w-full max-w-md shadow-elevated">
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          <CardDescription>{subtitle}</CardDescription>
        </CardHeader>
        <CardContent>
          {!isSupabaseConfigured && (
            <div className="mb-4 flex items-start gap-2.5 rounded-lg border border-accentOrange/30 bg-accentOrange-50 p-3 text-xs text-ink-primary">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-accentOrange-600" />
              <span>Configure <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_PUBLISHABLE_KEY (or VITE_SUPABASE_ANON_KEY)</code> in <code>.env</code> to enable authentication.</span>
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && <div className="space-y-1.5">
              <Label htmlFor="full-name">Full Name</Label>
              <Input id="full-name" autoComplete="name" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Your full name" required disabled={busy} />
            </div>}
            {mode !== 'reset-password' && <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required disabled={busy} />
            </div>}
            {mode !== 'forgot-password' && <div className="space-y-1.5">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 8 characters" required minLength={mode === 'login' ? 1 : 8} disabled={busy} />
            </div>}
            {error && <p role="alert" className="rounded-md bg-danger/10 p-3 text-sm text-danger">{error}</p>}
            {message && <p role="status" className="rounded-md bg-success/10 p-3 text-sm text-success">{message}</p>}
            <Button className="w-full" variant="accent" type="submit" disabled={busy || !isSupabaseConfigured}>{busy ? 'Please wait…' : cta}</Button>
          </form>
          <div className="flex items-center justify-between pt-5 text-xs text-ink-secondary">
            <Link to="/" className="inline-flex items-center gap-1 hover:text-navy"><ArrowLeft className="h-3.5 w-3.5" />Back to home</Link>
            {mode === 'login' ? <Link to="/signup" className="font-medium text-navy hover:underline">Need an account?</Link> : mode === 'signup' ? <Link to="/login" className="font-medium text-navy hover:underline">Already have an account?</Link> : mode === 'forgot-password' ? <Link to="/login" className="font-medium text-navy hover:underline">Back to sign in</Link> : null}
          </div>
          {mode === 'login' && <div className="pt-3 text-right text-xs"><Link to="/forgot-password" className="text-navy hover:underline">Forgot password?</Link></div>}
        </CardContent>
      </Card>
    </div>
  );
}
