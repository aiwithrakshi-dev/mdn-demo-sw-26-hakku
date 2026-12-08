/*!
 * Hakku · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { Language } from '@shared/profile';
import { t as translate } from '@shared/i18n';
import { apiRequest } from '@/lib/api';

type I18nKey = Parameters<typeof translate>[1];

export interface AuthUser {
  id: number;
  email: string;
  name: string;
  platformRole: 'none' | 'admin' | 'content_editor' | 'content_reviewer';
  orgId: number | null;
  orgName: string | null;
  orgKind: string | null;
  orgRole: 'org_admin' | 'field_agent' | 'partner_analyst' | null;
  stepUpUntil?: string | null;
}

interface AppContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: I18nKey) => string;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  user: AuthUser | null;
  authLoading: boolean;
  demoMode: boolean;
  refreshUser: () => Promise<void>;
  logout: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem('hakku_lang');
    return saved === 'kn' || saved === 'hi' || saved === 'en' ? saved : 'en';
  });

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('hakku_theme');
    return saved === 'dark' ? 'dark' : 'light';
  });

  const [user, setUser] = useState<AuthUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [demoMode, setDemoMode] = useState(true);

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('hakku_lang', lang);
    document.documentElement.lang = lang;
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('hakku_theme', theme);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const data = await apiRequest<{ user: AuthUser | null; demoMode: boolean }>('/auth/me');
      setUser(data.user);
      setDemoMode(data.demoMode);
    } catch {
      setUser(null);
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const logout = useCallback(async () => {
    try {
      await apiRequest('/auth/logout', { method: 'POST' });
    } catch {
      // ignore
    }
    setUser(null);
  }, []);

  const t = useCallback((key: I18nKey) => translate(language, key), [language]);

  return (
    <AppContext.Provider
      value={{
        language,
        setLanguage,
        t,
        theme,
        toggleTheme,
        user,
        authLoading,
        demoMode,
        refreshUser,
        logout,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
