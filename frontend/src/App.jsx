import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AppShell } from './components/layout/AppShell';
import { DashboardPage } from './pages/DashboardPage';
import { PremiumLanding as LandingPage } from './pages/PremiumLanding';
import { MotionProvider } from './motion/MotionProvider';
import { PageTransition } from './motion/PageTransition';
import { ProjectsPage } from './pages/ProjectsPage';
import { ProjectDetailPage } from './pages/ProjectDetailPage';
import { BoardViewPage } from './pages/BoardViewPage';
import { TasksPage } from './pages/TasksPage';
import { WhiteboardsPage } from './pages/WhiteboardsPage';
import { CodeWorkspacePage } from './pages/CodeWorkspacePage';
import { MeetingsPage } from './pages/MeetingsPage';
import { SettingsPage } from './pages/SettingsPage';
import { LoginPage } from './pages/LoginPage';
import { SignupPage } from './pages/SignupPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { AcceptProjectInvitationPage } from './pages/AcceptProjectInvitationPage';
import { DocumentsPage } from './pages/DocumentsPage';

const HomeRoute = () => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex h-dvh w-full items-center justify-center bg-[var(--surface-canvas)]">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-[var(--accent)] border-t-transparent" />
      </div>
    );
  }

  return isAuthenticated ? (
    <AppShell>
      <PageTransition>
        <DashboardPage />
      </PageTransition>
    </AppShell>
  ) : (
    <LandingPage />
  );
};

export default function App() {
  return (
    <MotionProvider>
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              {/* Root Route: Standalone LandingPage when unauthenticated, AppShell+DashboardPage when authenticated */}
              <Route path="/" element={<HomeRoute />} />

              {/* Standalone Marketing & Authentication Routes */}
              <Route path="/landing" element={<LandingPage />} />
              <Route path="/login" element={<PageTransition><LoginPage /></PageTransition>} />
              <Route path="/signup" element={<PageTransition><SignupPage /></PageTransition>} />
              <Route path="/accept-project-invitation" element={<AcceptProjectInvitationPage />} />

              {/* Persistent Shell Layout Routes for Authenticated Users */}
              <Route element={<AppShell />}>
                <Route path="/dashboard" element={<PageTransition><DashboardPage /></PageTransition>} />
                <Route path="/projects" element={<PageTransition><ProjectsPage /></PageTransition>} />
                <Route path="/projects/:projectId" element={<PageTransition><ProjectDetailPage /></PageTransition>} />
                <Route
                  path="/projects/:projectId/boards/:boardId"
                  element={<BoardViewPage />}
                />
                <Route path="/tasks" element={<PageTransition><TasksPage /></PageTransition>} />
                <Route path="/documents" element={<PageTransition><DocumentsPage /></PageTransition>} />
                <Route path="/whiteboards" element={<PageTransition fadeOnly><WhiteboardsPage /></PageTransition>} />
                <Route path="/code" element={<PageTransition fadeOnly className="h-full"><CodeWorkspacePage /></PageTransition>} />
                <Route path="/meetings" element={<PageTransition fadeOnly><MeetingsPage /></PageTransition>} />
                <Route path="/collaborative-editor-test" element={<DocumentsPage />} />
                <Route path="/settings" element={<PageTransition><SettingsPage /></PageTransition>} />
                <Route path="*" element={<NotFoundPage />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
    </MotionProvider>
  );
}