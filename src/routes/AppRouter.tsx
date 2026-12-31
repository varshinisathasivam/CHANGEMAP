import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { useApp } from '@/context/AppContext';
import { AppLayout } from '@/components/layout/AppLayout';
import { PageSkeleton } from '@/components/common/Skeleton';
import { LandingPage } from '@/pages/public/LandingPage';
import { LoginPage } from '@/pages/auth/LoginPage';
import { RegisterPage } from '@/pages/auth/RegisterPage';

const DashboardPage = lazy(() =>
  import('@/pages/dashboard/DashboardPage').then((m) => ({ default: m.DashboardPage }))
);
const MyPlansPage = lazy(() =>
  import('@/pages/plans/MyPlansPage').then((m) => ({ default: m.MyPlansPage }))
);
const CreatePlanPage = lazy(() =>
  import('@/pages/plans/CreatePlanPage').then((m) => ({ default: m.CreatePlanPage }))
);
const QuestionnairePage = lazy(() =>
  import('@/pages/plans/QuestionnairePage').then((m) => ({ default: m.QuestionnairePage }))
);
const ActionPlanDetailPage = lazy(() =>
  import('@/pages/plans/ActionPlanDetailPage').then((m) => ({ default: m.ActionPlanDetailPage }))
);
const ImpactMapPage = lazy(() =>
  import('@/pages/impact-map/ImpactMapPage').then((m) => ({ default: m.ImpactMapPage }))
);
const TasksPage = lazy(() =>
  import('@/pages/tasks/TasksPage').then((m) => ({ default: m.TasksPage }))
);
const SimulatorPage = lazy(() =>
  import('@/pages/simulator/SimulatorPage').then((m) => ({ default: m.SimulatorPage }))
);
const HistoryPage = lazy(() =>
  import('@/pages/history/HistoryPage').then((m) => ({ default: m.HistoryPage }))
);
const NotificationsPage = lazy(() =>
  import('@/pages/settings/NotificationsPage').then((m) => ({ default: m.NotificationsPage }))
);
const SettingsPage = lazy(() =>
  import('@/pages/settings/SettingsPage').then((m) => ({ default: m.SettingsPage }))
);

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useApp();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
};

const LazyPage: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <Suspense fallback={<PageSkeleton />}>{children}</Suspense>
);

export const AppRouter: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Authenticated Application Shell */}
        <Route
          element={
            <ProtectedRoute>
              <AppLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/dashboard" element={<LazyPage><DashboardPage /></LazyPage>} />
          <Route path="/plans" element={<LazyPage><MyPlansPage /></LazyPage>} />
          <Route path="/plans/new" element={<LazyPage><CreatePlanPage /></LazyPage>} />
          <Route path="/plans/new/:eventId" element={<LazyPage><QuestionnairePage /></LazyPage>} />
          <Route path="/plans/:planId" element={<LazyPage><ActionPlanDetailPage /></LazyPage>} />
          <Route path="/impact-map" element={<LazyPage><ImpactMapPage /></LazyPage>} />
          <Route path="/tasks" element={<LazyPage><TasksPage /></LazyPage>} />
          <Route path="/simulator" element={<LazyPage><SimulatorPage /></LazyPage>} />
          <Route path="/history" element={<LazyPage><HistoryPage /></LazyPage>} />
          <Route path="/notifications" element={<LazyPage><NotificationsPage /></LazyPage>} />
          <Route path="/settings" element={<LazyPage><SettingsPage /></LazyPage>} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
};
