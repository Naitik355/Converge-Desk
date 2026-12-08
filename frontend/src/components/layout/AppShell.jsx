import React, { useState, useEffect } from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Sidebar } from './Sidebar';
import { Navbar } from './Navbar';
import { X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { MeetingProvider } from '../../context/MeetingContext';
import { LiveMeetingLayer } from '../meetings/LiveMeetingLayer';
import { BrandMark } from '../common/BrandMark';

export const AppShell = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();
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
    document.body.style.overflow = isMobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobileOpen]);

  if (isLoading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-transparent">
        <div className="flex flex-col items-center gap-4">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'linear' }}
          >
            <BrandMark size={52} />
          </motion.div>
          <p className="text-[15px] text-[var(--text-muted)]">Opening your workspace…</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/landing" replace />;
  }

  return (
    <MeetingProvider>
      <div className="flex h-screen w-screen overflow-hidden bg-transparent text-[var(--text-primary)]">
        <div className="hidden shrink-0 md:flex">
          <Sidebar isCollapsed={isCollapsed} onToggleCollapse={() => setIsCollapsed(!isCollapsed)} />
        </div>

        <AnimatePresence>
          {isMobileOpen && (
            <div className="fixed inset-0 z-50 flex md:hidden" role="dialog" aria-modal="true">
              <motion.div
                className="fixed inset-0 bg-[#080a1c]/60 backdrop-blur-[3px]"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsMobileOpen(false)}
              />
              <motion.div
                className="relative z-50 flex max-w-[88vw] flex-col shadow-[var(--shadow-menu)]"
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                transition={{ type: 'spring', stiffness: 380, damping: 38 }}
              >
                <button
                  onClick={() => setIsMobileOpen(false)}
                  className="absolute right-3 top-5 z-10 cursor-pointer rounded-[10px] p-2 text-[var(--text-muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]"
                  aria-label="Close menu"
                >
                  <X className="h-5 w-5" />
                </button>
                <Sidebar
                  isCollapsed={false}
                  onToggleCollapse={() => {}}
                  onCloseMobile={() => setIsMobileOpen(false)}
                />
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
          <Navbar onOpenMobileMenu={() => setIsMobileOpen(true)} />
          <main className="relative flex-1 overflow-y-auto">{children || <Outlet />}</main>
        </div>
        <LiveMeetingLayer />
      </div>
    </MeetingProvider>
  );
};
