/*!
 * Hakku · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */

import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity,
  BarChart3,
  BookOpen,
  CalendarClock,
  ClipboardList,
  Code2,
  FileCheck2,
  FolderKanban,
  Info,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Palette,
  Shield,
} from 'lucide-react';
import { useApp } from '@/contexts/AppContext';
import { BrandLockup, CreditBar, LanguageSwitch, ThemeToggle, WhatsAppContactButton } from './HakkuBrand';

export function ConsoleLayout({ children, title }: { children: React.ReactNode; title?: string }) {
  const { user, logout } = useApp();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navItems: Array<{ to: string; label: string; icon: React.ReactNode; show: boolean }> = [
    { to: '/console', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" />, show: Boolean(user?.orgId) },
    { to: '/console/cases', label: 'Cases', icon: <FolderKanban className="w-4 h-4" />, show: Boolean(user?.orgId) },
    { to: '/console/applications', label: 'Applications', icon: <ClipboardList className="w-4 h-4" />, show: Boolean(user?.orgId) },
    { to: '/console/followups', label: 'Follow-ups', icon: <CalendarClock className="w-4 h-4" />, show: Boolean(user?.orgId) },
    { to: '/console/simulator', label: 'WhatsApp simulator', icon: <MessageSquare className="w-4 h-4" />, show: true },
    { to: '/console/reports', label: 'Reports', icon: <BarChart3 className="w-4 h-4" />, show: Boolean(user?.orgId) },
    { to: '/console/api', label: 'Partner API & Consent', icon: <Code2 className="w-4 h-4" />, show: Boolean(user?.orgId) },
    { to: '/console/activity', label: 'Activity log', icon: <Activity className="w-4 h-4" />, show: true },
    {
      to: '/content',
      label: 'Content review',
      icon: <FileCheck2 className="w-4 h-4" />,
      show: user?.platformRole === 'admin' || user?.platformRole === 'content_editor' || user?.platformRole === 'content_reviewer',
    },
    {
      to: '/admin',
      label: 'Platform admin',
      icon: <Shield className="w-4 h-4" />,
      show: user?.platformRole === 'admin',
    },
    { to: '/console/design-system', label: 'Design system', icon: <Palette className="w-4 h-4" />, show: true },
    { to: '/console/about', label: 'About & credits', icon: <Info className="w-4 h-4" />, show: true },
  ].filter((i) => i.show);

  return (
    <div className="min-h-screen flex bg-[var(--paper)] text-[var(--ink)]">
      {/* Left rail */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col border-r border-[var(--border)] bg-[var(--paper-2)]">
        <div className="h-16 px-4 flex items-center border-b border-[var(--border)]">
          <Link to="/">
            <BrandLockup compact />
          </Link>
        </div>

        <div className="px-4 py-3 border-b border-[var(--border)] bg-[var(--surface)]/60">
          <p className="text-xs font-semibold text-[var(--ink)] truncate">{user?.name || 'Signed in'}</p>
          <p className="text-[11px] text-[var(--ink-2)] truncate">
            {user?.orgName || (user?.platformRole !== 'none' ? `Platform · ${user?.platformRole}` : 'Hakku Workspace')}
          </p>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto" aria-label="Console navigation">
          {navItems.map((item) => {
            const active = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? 'bg-[var(--primary)] text-[var(--primary-ink)]'
                    : 'text-[var(--ink-2)] hover:text-[var(--ink)] hover:bg-[var(--surface)]'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </Link>
            );
          })}

          <div className="pt-3 mt-3 border-t border-[var(--border)]">
            <Link
              to="/check"
              className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-[var(--ink-2)] hover:text-[var(--primary)] hover:bg-[var(--surface)]"
            >
              <BookOpen className="w-4 h-4" />
              <span>Public citizen check</span>
            </Link>
          </div>
        </nav>

        <div className="p-3 border-t border-[var(--border)] space-y-2.5 bg-[var(--surface)]/70">
          <WhatsAppContactButton className="w-full justify-center" />
          <CreditBar compact />
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold border border-[var(--border)] text-[var(--ink-2)] hover:text-[var(--ink)] hover:bg-[var(--paper-2)] cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign out
          </button>
        </div>
      </aside>

      {/* Main area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 px-4 sm:px-6 border-b border-[var(--border)] bg-[var(--paper)]/92 backdrop-blur-md flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link to="/" className="lg:hidden">
              <BrandLockup compact />
            </Link>
            {title && <h1 className="text-lg font-bold tracking-tight truncate">{title}</h1>}
          </div>
          <div className="flex items-center gap-2.5">
            <LanguageSwitch />
            <ThemeToggle />
            <button
              type="button"
              onClick={handleLogout}
              className="lg:hidden px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-[var(--border)]"
            >
              Sign out
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-6xl w-full mx-auto">{children}</main>

        <footer className="px-4 sm:px-6 py-4 border-t border-[var(--border)] bg-[var(--paper-2)] flex flex-wrap items-center justify-between gap-3">
          <CreditBar />
          <WhatsAppContactButton />
        </footer>
      </div>
    </div>
  );
}
