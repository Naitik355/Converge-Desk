import React, { useState, useEffect } from 'react';
import { Outlet, Navigate, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Navbar } from './Navbar';
import { X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { MeetingProvider } from '../../context/MeetingContext';
import { LiveMeetingLayer } from '../meetings/LiveMeetingLayer';
import { BrandMark } from '../../pages/LandingPage';
import { useDesignKitSuppressed } from '../../utils/designKitStyles';

export const AppShell = ({ children }) => {
  useDesignKitSuppressed();
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isMobileOpen) setIsMobileOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isMobileOpen]);

  useEffect(() => {
    if (isMobileOpen) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobileOpen]);

  if (isLoading) {
    return (
      <div className="flex h-dvh w-full items-center justify-center bg-[var(--canvas)]">
        <div className="flex flex-col items-center gap-5">
          <span className="relative flex h-11 w-11 items-center justify-center rounded-[6px] bg-[var(--ink)] text-[var(--on-ink)]">
            <BrandMark size={20} />
            <span className="absolute -inset-1.5 animate-spin rounded-[9px] border-2 border-transparent border-t-[var(--accent)]" />
          </span>
          <p className="sx-eyebrow">Opening your workspace</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/landing" replace />;
  }

  return (
    <MeetingProvider>
      <div className="flex h-dvh w-full overflow-hidden bg-[var(--canvas)] text-[var(--text-primary)]">
        <div className="hidden shrink-0 md:flex">
          <Sidebar
            isCollapsed={isCollapsed}
            onToggleCollapse={() => setIsCollapsed(!isCollapsed)}
          />
        </div>

        {isMobileOpen && (
          <div className="fixed inset-0 z-50 flex md:hidden" role="dialog" aria-modal="true">
            <div
              className="animate-in fade-in fixed inset-0 bg-[#1b140c]/60 backdrop-blur-[3px] duration-150"
              onClick={() => setIsMobileOpen(false)}
            />
            <div className="animate-in slide-in-from-left relative z-50 flex w-[272px] max-w-[85vw] flex-col border-r border-[var(--border-subtle)] bg-[var(--surface)] shadow-[var(--shadow-menu)] duration-200">
              <button
                onClick={() => setIsMobileOpen(false)}
                className="absolute right-3 top-4 z-10 rounded-[5px] p-2 text-[var(--text-muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]"
                aria-label="Close menu"
              >
                <X className="h-4 w-4" />
              </button>
              <Sidebar
                isCollapsed={false}
                onToggleCollapse={() => {}}
                onCloseMobile={() => setIsMobileOpen(false)}
              />
            </div>
          </div>
        )}

        <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
          <Navbar onOpenMobileMenu={() => setIsMobileOpen(true)} />
          <div role="main" key={location.pathname} className="sx-page relative min-h-0 flex-1 overflow-y-auto">
            {children || <Outlet />}
          </div>
        </div>
        <LiveMeetingLayer />
      </div>
    </MeetingProvider>
  );
};
