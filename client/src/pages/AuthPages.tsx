/*!
 * Hakku · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */

import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { KeyRound, LogIn, ShieldCheck } from 'lucide-react';
import { PublicLayout } from '@/components/PublicLayout';
import { CreditBar } from '@/components/HakkuBrand';
import { useApp } from '@/contexts/AppContext';
import { apiRequest } from '@/lib/api';

const DEMO_ACCOUNTS = [
  { email: 'admin@hakku.demo', role: 'Platform Admin', desc: 'All orgs, jobs & videos' },
  { email: 'editor@hakku.demo', role: 'Content Editor', desc: 'Drafts scheme rule updates' },
  { email: 'reviewer@hakku.demo', role: 'Content Reviewer', desc: 'Independent 2nd-person approval' },
  { email: 'admin@kalpavriksha.demo', role: 'NGO Admin (Hassan)', desc: 'Kalpavriksha Seva Trust' },
  { email: 'agent@kalpavriksha.demo', role: 'Field Agent (Hassan)', desc: 'Assigned cases only' },
  { email: 'analyst@malnadbank.demo', role: 'Partner Analyst', desc: 'Malnad Grameena Bank API' },
  { email: 'admin@udupiyouth.demo', role: 'NGO Admin (Udupi)', desc: 'Proves strict org isolation' },
];

export function LoginPage() {
  const { refreshUser, demoMode } = useApp();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const doLogin = async (loginEmail: string, loginPassword: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiRequest<{ user: { platformRole: string; orgId: number | null } }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      await refreshUser();
      if (res.user.platformRole === 'admin') navigate('/admin');
      else if (res.user.platformRole.startsWith('content_')) navigate('/content');
      else navigate('/console');
    } catch (e: any) {
      setError(e?.message || 'Sign in failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <PublicLayout>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-6 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8 space-y-5 shadow-[var(--shadow-md)]">
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--primary)]">Staff, NGO & Partner Sign In</p>
            <h1 className="text-2xl font-bold">Sign in to Hakku</h1>
            <p className="text-xs text-[var(--ink-2)]">
              Citizens do not need an account — <Link to="/check" className="text-[var(--primary)] underline">start a free check directly</Link>.
            </p>
          </div>

          {error && (
            <div className="rounded-xl bg-[var(--ask-soft)] border border-[var(--ask)]/30 px-4 py-3 text-sm text-[var(--ask)]">
              {error}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              doLogin(email, password);
            }}
            className="space-y-4"
          >
            <div className="space-y-1">
              <label htmlFor="login-email" className="text-xs font-semibold text-[var(--ink-2)]">Email address</label>
              <input
                id="login-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="asha@kalpavriksha.demo"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-strong)] bg-[var(--paper)] text-sm"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="login-password" className="text-xs font-semibold text-[var(--ink-2)]">Password</label>
              <input
                id="login-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-strong)] bg-[var(--paper)] text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-[var(--primary)] text-white font-semibold text-sm hover:bg-[var(--primary-hover)] disabled:opacity-50 cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              <span>{loading ? 'Signing in...' : 'Sign in'}</span>
            </button>
          </form>

          <div className="flex items-center justify-between text-xs pt-2 border-t border-[var(--border)]">
            <Link to="/forgot-password" className="text-[var(--primary)] hover:underline">
              Forgot password?
            </Link>
            <CreditBar compact />
          </div>
        </div>

        {demoMode && (
          <div className="lg:col-span-6 rounded-2xl border border-[var(--border)] bg-[var(--paper-2)] p-6 space-y-4">
            <div className="flex items-center gap-2 text-sm font-bold text-[var(--ink)]">
              <ShieldCheck className="w-4 h-4 text-[var(--likely)]" />
              <span>Demo Accounts (Password: Demo@12345)</span>
            </div>
            <p className="text-xs text-[var(--ink-2)]">
              Click any role below to sign in immediately and test RBAC, org isolation, two-person review, and the consent-first Partner API.
            </p>
            <div className="space-y-2">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.email}
                  type="button"
                  disabled={loading}
                  onClick={() => doLogin(acc.email, 'Demo@12345')}
                  className="w-full text-left rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 hover:border-[var(--primary)] transition-all flex items-center justify-between gap-2 cursor-pointer"
                >
                  <div>
                    <p className="text-sm font-bold text-[var(--ink)]">{acc.role}</p>
                    <p className="text-xs text-[var(--ink-2)]">{acc.email} · {acc.desc}</p>
                  </div>
                  <span className="text-xs font-semibold text-[var(--primary)] shrink-0">Sign in →</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </PublicLayout>
  );
}

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [result, setResult] = useState<{ message: string; demoLink?: string; demoNote?: string } | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await apiRequest<{ message: string; demoLink?: string; demoNote?: string }>('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
    setResult(res);
  };

  return (
    <PublicLayout>
      <div className="max-w-md mx-auto px-4 py-14 space-y-5">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 space-y-4">
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <KeyRound className="w-5 h-5 text-[var(--primary)]" /> Reset password
          </h1>
          <form onSubmit={submit} className="space-y-3">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Your account email"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-strong)] bg-[var(--paper)] text-sm"
            />
            <button type="submit" className="w-full py-2.5 rounded-xl bg-[var(--primary)] text-white text-sm font-semibold cursor-pointer">
              Send reset link
            </button>
          </form>
          {result && (
            <div className="rounded-xl bg-[var(--paper-2)] p-4 text-sm space-y-2">
              <p>{result.message}</p>
              {result.demoLink && (
                <p className="text-xs">
                  {result.demoNote}{' '}
                  <Link to={result.demoLink} className="font-semibold text-[var(--primary)] underline">
                    Open reset page →
                  </Link>
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </PublicLayout>
  );
}

export function ResetPasswordPage() {
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await apiRequest('/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ token, password }),
      });
      navigate('/login');
    } catch (err: any) {
      setError(err?.message || 'Reset failed.');
    }
  };

  return (
    <PublicLayout>
      <div className="max-w-md mx-auto px-4 py-14">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 space-y-4">
          <h1 className="text-2xl font-bold">Choose a new password</h1>
          {error && <p className="text-sm text-[var(--ask)]">{error}</p>}
          <form onSubmit={submit} className="space-y-3">
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 10 characters (upper, lower, number)"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-strong)] bg-[var(--paper)] text-sm"
            />
            <button type="submit" className="w-full py-2.5 rounded-xl bg-[var(--primary)] text-white text-sm font-semibold cursor-pointer">
              Save new password
            </button>
          </form>
        </div>
      </div>
    </PublicLayout>
  );
}

export function InviteAcceptPage() {
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();
  const { refreshUser } = useApp();
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await apiRequest('/auth/accept-invite', {
        method: 'POST',
        body: JSON.stringify({ token, name, password }),
      });
      await refreshUser();
      navigate('/console');
    } catch (err: any) {
      setError(err?.message || 'Could not accept invitation.');
    }
  };

  return (
    <PublicLayout>
      <div className="max-w-md mx-auto px-4 py-14">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 space-y-4">
          <h1 className="text-2xl font-bold">Accept team invitation</h1>
          {error && <p className="text-sm text-[var(--ask)]">{error}</p>}
          <form onSubmit={submit} className="space-y-3">
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your full name"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-strong)] bg-[var(--paper)] text-sm"
            />
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Create a strong password (10+ chars)"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-strong)] bg-[var(--paper)] text-sm"
            />
            <button type="submit" className="w-full py-2.5 rounded-xl bg-[var(--primary)] text-white text-sm font-semibold cursor-pointer">
              Join organisation
            </button>
          </form>
        </div>
      </div>
    </PublicLayout>
  );
}
