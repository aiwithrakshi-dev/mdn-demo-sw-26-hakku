/*!
 * Hakku · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */

import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useApp } from '@/contexts/AppContext';
import {
  BrandLockup,
  CreditBar,
  LanguageSwitch,
  SafetyNotice,
  ThemeToggle,
  WhatsAppContactButton,
} from './HakkuBrand';

export function PublicLayout({ children }: { children: React.ReactNode }) {
  const { user } = useApp();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const navLinks = [
    { to: '/check', label: 'Check schemes' },
    { to: '/schemes', label: 'Schemes' },
    { to: '/changes', label: 'Changes' },
    { to: '/safety', label: 'Safety' },
    { to: '/guides', label: 'Guides' },
  ];

  const isActive = (path: string) => location.pathname === path || location.pathname.startsWith(`${path}/`);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--paper)] text-[var(--ink)]">
      <header className="sticky top-0 z-40 h-16 border-b border-[var(--border)] bg-[var(--paper)]/92 backdrop-blur-md">
        <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4">
          <Link to="/" className="shrink-0 focus-visible:outline-none">
            <BrandLockup />
          </Link>

          <nav className="hidden md:flex items-center gap-1" aria-label="Primary navigation">
            {navLinks.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive(item.to)
                    ? 'bg-[var(--primary-soft)] text-[var(--primary)] font-semibold'
                    : 'text-[var(--ink-2)] hover:text-[var(--ink)] hover:bg-[var(--paper-2)]'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-2.5">
            <LanguageSwitch />
            <ThemeToggle />
            {user ? (
              <Link
                to={user.platformRole === 'admin' ? '/admin' : user.platformRole.startsWith('content_') ? '/content' : '/console'}
                className="px-3.5 py-2 rounded-lg text-sm font-semibold bg-[var(--primary)] text-[var(--primary-ink)] hover:bg-[var(--primary-hover)] transition-colors"
              >
                Open console
              </Link>
            ) : (
              <Link
                to="/login"
                className="px-3.5 py-2 rounded-lg text-sm font-semibold border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--primary)] hover:text-[var(--primary)] transition-colors"
              >
                Staff sign in
              </Link>
            )}
          </div>

          <div className="flex md:hidden items-center gap-2">
            <LanguageSwitch />
            <ThemeToggle />
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label="Toggle menu"
              className="p-2 rounded-lg border border-[var(--border)] bg-[var(--surface)]"
            >
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="md:hidden border-b border-[var(--border)] bg-[var(--surface)] px-4 py-4 space-y-2 shadow-[var(--shadow-md)]">
            {navLinks.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMenuOpen(false)}
                className="block px-3 py-2 rounded-lg text-sm font-medium text-[var(--ink)] hover:bg-[var(--paper-2)]"
              >
                {item.label}
              </Link>
            ))}
            <div className="pt-2 border-t border-[var(--border)] flex flex-wrap gap-2">
              <Link
                to={user ? '/console' : '/login'}
                onClick={() => setMenuOpen(false)}
                className="px-4 py-2 rounded-lg text-sm font-semibold bg-[var(--primary)] text-[var(--primary-ink)]"
              >
                {user ? 'Open console' : 'Staff sign in'}
              </Link>
              <WhatsAppContactButton />
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-[var(--border)] bg-[var(--paper-2)] mt-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-6">
          <SafetyNotice compact />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-2">
            <div className="space-y-3">
              <BrandLockup />
              <p className="text-sm text-[var(--ink-2)] max-w-sm leading-relaxed">
                Free government scheme eligibility and application assistant for Karnataka and Central India in Kannada, Hindi, and English.
              </p>
              <WhatsAppContactButton variant="outline" />
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="space-y-2">
                <p className="font-semibold text-[var(--ink)]">For citizens</p>
                <ul className="space-y-1.5 text-[var(--ink-2)]">
                  <li><Link to="/check" className="hover:text-[var(--primary)]">Start free check</Link></li>
                  <li><Link to="/schemes" className="hover:text-[var(--primary)]">All schemes</Link></li>
                  <li><Link to="/changes" className="hover:text-[var(--primary)]">Recent rule changes</Link></li>
                  <li><Link to="/guides" className="hover:text-[var(--primary)]">Guides & product film</Link></li>
                </ul>
              </div>
              <div className="space-y-2">
                <p className="font-semibold text-[var(--ink)]">Trust & teams</p>
                <ul className="space-y-1.5 text-[var(--ink-2)]">
                  <li><Link to="/safety" className="hover:text-[var(--primary)]">Safety & anti-scam</Link></li>
                  <li><Link to="/privacy" className="hover:text-[var(--primary)]">Privacy & data</Link></li>
                  <li><Link to="/terms" className="hover:text-[var(--primary)]">Terms of use</Link></li>
                  <li><Link to="/login" className="hover:text-[var(--primary)]">NGO & Partner sign in</Link></li>
                </ul>
              </div>
            </div>

            <div className="space-y-3 md:text-right">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-3)]">Credits & Contact</p>
              <CreditBar className="md:justify-end" />
              <p className="text-xs text-[var(--ink-3)]">
                Built with official public scheme sources only. Not affiliated with the Government of India or Government of Karnataka.
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
