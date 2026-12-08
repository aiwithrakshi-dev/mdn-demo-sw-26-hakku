/*!
 * Hakku · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */

import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import ErrorBoundary from './components/ErrorBoundary';
import { AppProvider, useApp } from './contexts/AppContext';
import { LandingPage } from './pages/LandingPage';
import { CheckPage } from './pages/CheckPage';
import { ResultsPage } from './pages/ResultsPage';
import {
  ChangesPage,
  ConsentPage,
  GuidesPage,
  PrivacyPage,
  SafetyPage,
  SchemeDetailPage,
  SchemesCataloguePage,
  TermsPage,
} from './pages/PublicPages';
import { ForgotPasswordPage, InviteAcceptPage, LoginPage, ResetPasswordPage } from './pages/AuthPages';
import {
  ActivityPage,
  ApplicationsPage,
  CaseDetailPage,
  CasesPage,
  ConsoleOverviewPage,
  FollowupsPage,
  ReportsPage,
  SimulatorPage,
} from './pages/ConsolePages';
import {
  AboutCreditsPage,
  AdminPage,
  ContentReviewPage,
  DesignSystemPage,
  PartnerApiPage,
} from './pages/PartnerContentAdminPages';

function RequireAuth({ children }: { children: React.ReactNode }) {
  const { user, authLoading } = useApp();
  if (authLoading) {
    return <div className="min-h-screen flex items-center justify-center text-sm text-[var(--ink-2)]">Loading session...</div>;
  }
  if (!user) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <BrowserRouter>
          <Routes>
            {/* Public & Citizen routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/check" element={<CheckPage />} />
            <Route path="/r/:token" element={<ResultsPage />} />
            <Route path="/schemes" element={<SchemesCataloguePage />} />
            <Route path="/schemes/:slug" element={<SchemeDetailPage />} />
            <Route path="/changes" element={<ChangesPage />} />
            <Route path="/safety" element={<SafetyPage />} />
            <Route path="/guides" element={<GuidesPage />} />
            <Route path="/privacy" element={<PrivacyPage />} />
            <Route path="/terms" element={<TermsPage />} />
            <Route path="/consent/:token" element={<ConsentPage />} />

            {/* Auth routes */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
            <Route path="/invite/:token" element={<InviteAcceptPage />} />

            {/* Authenticated NGO, Partner, Content & Admin routes */}
            <Route path="/console" element={<RequireAuth><ConsoleOverviewPage /></RequireAuth>} />
            <Route path="/console/cases" element={<RequireAuth><CasesPage /></RequireAuth>} />
            <Route path="/console/cases/:id" element={<RequireAuth><CaseDetailPage /></RequireAuth>} />
            <Route path="/console/applications" element={<RequireAuth><ApplicationsPage /></RequireAuth>} />
            <Route path="/console/followups" element={<RequireAuth><FollowupsPage /></RequireAuth>} />
            <Route path="/console/simulator" element={<RequireAuth><SimulatorPage /></RequireAuth>} />
            <Route path="/console/reports" element={<RequireAuth><ReportsPage /></RequireAuth>} />
            <Route path="/console/activity" element={<RequireAuth><ActivityPage /></RequireAuth>} />
            <Route path="/console/api" element={<RequireAuth><PartnerApiPage /></RequireAuth>} />
            <Route path="/console/design-system" element={<RequireAuth><DesignSystemPage /></RequireAuth>} />
            <Route path="/console/about" element={<RequireAuth><AboutCreditsPage /></RequireAuth>} />

            <Route path="/content" element={<RequireAuth><ContentReviewPage /></RequireAuth>} />
            <Route path="/admin" element={<RequireAuth><AdminPage /></RequireAuth>} />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AppProvider>
    </ErrorBoundary>
  );
}
