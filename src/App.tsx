/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Suspense, lazy } from 'react';
import { NavigationProvider, useNavigation } from './context/NavigationContext.tsx';
import { AuthProvider } from './context/AuthContext.tsx';
import { LanguageProvider } from './context/LanguageContext.tsx';
import { PreferencesProvider } from './context/PreferencesContext.tsx';
import { TaskProvider } from './context/TaskContext.tsx';
import { ThemeProvider } from './context/ThemeContext.tsx';
import { ProtectedRoute } from './components/auth/ProtectedRoute.tsx';
import { AdminProtectedRoute } from './components/auth/AdminProtectedRoute.tsx';
import { OfflineIndicator } from './components/pwa/PWAInstallButton.tsx';
import { FeedbackWidget } from './components/feedback/FeedbackWidget.tsx';
import { HomePage } from './pages/HomePage.tsx';

// Lazy-loaded pages for faster initial load on budget Android phones and 4G networks
const DashboardPage = lazy(() =>
  import('./pages/DashboardPage.tsx').then((m) => ({ default: m.DashboardPage }))
);
const ExamsPage = lazy(() =>
  import('./pages/ExamsPage.tsx').then((m) => ({ default: m.ExamsPage }))
);
const PracticeQuantPage = lazy(() =>
  import('./pages/PracticeQuantPage.tsx').then((m) => ({ default: m.PracticeQuantPage }))
);
const PracticeReasoningPage = lazy(() =>
  import('./pages/PracticeReasoningPage.tsx').then((m) => ({ default: m.PracticeReasoningPage }))
);
const PracticeEnglishPage = lazy(() =>
  import('./pages/PracticeEnglishPage.tsx').then((m) => ({ default: m.PracticeEnglishPage }))
);
const AdaptivePracticePage = lazy(() =>
  import('./pages/AdaptivePracticePage.tsx').then((m) => ({ default: m.AdaptivePracticePage }))
);
const MockTestsPage = lazy(() =>
  import('./pages/MockTestsPage.tsx').then((m) => ({ default: m.MockTestsPage }))
);
const PreviousPapersPage = lazy(() =>
  import('./pages/PreviousPapersPage.tsx').then((m) => ({ default: m.PreviousPapersPage }))
);
const StudyPlannerPage = lazy(() =>
  import('./pages/StudyPlannerPage.tsx').then((m) => ({ default: m.StudyPlannerPage }))
);
const AnalyticsPage = lazy(() =>
  import('./pages/AnalyticsPage.tsx').then((m) => ({ default: m.AnalyticsPage }))
);
const AiAssistantPage = lazy(() =>
  import('./pages/AiAssistantPage.tsx').then((m) => ({ default: m.AiAssistantPage }))
);
const ExamReadinessPage = lazy(() =>
  import('./pages/ExamReadinessPage.tsx').then((m) => ({ default: m.ExamReadinessPage }))
);
const RevisionCentrePage = lazy(() =>
  import('./pages/RevisionCentrePage.tsx').then((m) => ({ default: m.RevisionCentrePage }))
);
const CurrentAffairsPage = lazy(() =>
  import('./pages/CurrentAffairsPage.tsx').then((m) => ({ default: m.CurrentAffairsPage }))
);
const BrainGamesPage = lazy(() =>
  import('./pages/BrainGamesPage.tsx').then((m) => ({ default: m.BrainGamesPage }))
);
const LoginPage = lazy(() =>
  import('./pages/LoginPage.tsx').then((m) => ({ default: m.LoginPage }))
);
const RegisterPage = lazy(() =>
  import('./pages/RegisterPage.tsx').then((m) => ({ default: m.RegisterPage }))
);
const ForgotPasswordPage = lazy(() =>
  import('./pages/ForgotPasswordPage.tsx').then((m) => ({ default: m.ForgotPasswordPage }))
);
const AdminDashboardPage = lazy(() =>
  import('./pages/admin/AdminDashboardPage.tsx').then((m) => ({ default: m.AdminDashboardPage }))
);

function RouteLoadingFallback() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-slate-950 flex items-center justify-center p-4">
      <div className="text-center space-y-3">
        <div className="w-9 h-9 border-3 border-blue-200 dark:border-slate-700 border-t-[#1D4ED8] dark:border-t-blue-400 rounded-full animate-spin mx-auto" />
        <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Loading Bankora module...</p>
      </div>
    </div>
  );
}

function AppRouter() {
  const { currentPath } = useNavigation();

  // Normalize path without trailing slashes or hash
  const path = currentPath.split('#')[0].replace(/\/+$/, '') || '/';

  switch (path) {
    // Public Routes
    case '/':
      return <HomePage />;
    case '/login':
      return <LoginPage />;
    case '/register':
      return <RegisterPage />;
    case '/forgot-password':
      return <ForgotPasswordPage />;

    // Protected Student Application Routes
    case '/dashboard':
      return (
        <ProtectedRoute>
          <DashboardPage />
        </ProtectedRoute>
      );
    case '/exams':
      return (
        <ProtectedRoute>
          <ExamsPage />
        </ProtectedRoute>
      );
    case '/practice/quant':
      return (
        <ProtectedRoute>
          <PracticeQuantPage />
        </ProtectedRoute>
      );
    case '/practice/reasoning':
      return (
        <ProtectedRoute>
          <PracticeReasoningPage />
        </ProtectedRoute>
      );
    case '/practice/english':
      return (
        <ProtectedRoute>
          <PracticeEnglishPage />
        </ProtectedRoute>
      );
    case '/practice/adaptive':
    case '/adaptive-practice':
      return (
        <ProtectedRoute>
          <AdaptivePracticePage />
        </ProtectedRoute>
      );
    case '/mock-tests':
      return (
        <ProtectedRoute>
          <MockTestsPage />
        </ProtectedRoute>
      );
    case '/previous-year-papers':
    case '/previous-papers':
      return (
        <ProtectedRoute>
          <PreviousPapersPage />
        </ProtectedRoute>
      );
    case '/study-planner':
    case '/planner':
      return (
        <ProtectedRoute>
          <StudyPlannerPage />
        </ProtectedRoute>
      );
    case '/analytics':
      return (
        <ProtectedRoute>
          <AnalyticsPage />
        </ProtectedRoute>
      );
    case '/ai-assistant':
      return (
        <ProtectedRoute>
          <AiAssistantPage />
        </ProtectedRoute>
      );
    case '/exam-readiness':
    case '/readiness':
      return (
        <ProtectedRoute>
          <ExamReadinessPage />
        </ProtectedRoute>
      );
    case '/revision':
    case '/revision-centre':
      return (
        <ProtectedRoute>
          <RevisionCentrePage />
        </ProtectedRoute>
      );
    case '/current-affairs':
    case '/banking-awareness':
      return (
        <ProtectedRoute>
          <CurrentAffairsPage />
        </ProtectedRoute>
      );
    case '/games':
    case '/brain-games':
      return (
        <ProtectedRoute>
          <BrainGamesPage />
        </ProtectedRoute>
      );

    // Secure Admin Panel Routes
    case '/admin':
    case '/admin/questions':
    case '/admin/reviews':
    case '/admin/exams':
    case '/admin/import-export':
    case '/admin/users':
    case '/admin/audit-logs':
    case '/admin-panel':
    case '/admin-dashboard':
      return (
        <AdminProtectedRoute>
          <AdminDashboardPage />
        </AdminProtectedRoute>
      );

    default:
      if (path.startsWith('/admin')) {
        return (
          <AdminProtectedRoute>
            <AdminDashboardPage />
          </AdminProtectedRoute>
        );
      }
      if (path.startsWith('/practice')) {
        return (
          <ProtectedRoute>
            <PracticeQuantPage />
          </ProtectedRoute>
        );
      }
      return <HomePage />;
  }
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <LanguageProvider>
          <PreferencesProvider>
            <TaskProvider>
              <NavigationProvider>
                <Suspense fallback={<RouteLoadingFallback />}>
                  <AppRouter />
                </Suspense>
                <FeedbackWidget />
                <OfflineIndicator />
              </NavigationProvider>
            </TaskProvider>
          </PreferencesProvider>
        </LanguageProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

