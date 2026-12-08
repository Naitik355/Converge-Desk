import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Menu,
  Search,
  Bell,
  Plus,
  Settings,
  Sun,
  Moon,
  LogOut,
  ChevronRight,
  FolderKanban,
  CheckCheck,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { Button } from '../common/Button';
import { GlobalSearch } from '../common/GlobalSearch';
import { CreateProjectModal } from '../projects/CreateProjectModal';

const PAGE_META = {
  '/': { title: 'Dashboard', parent: 'Workspace', module: 'project' },
  '/dashboard': { title: 'Dashboard', parent: 'Workspace', module: 'project' },
  '/projects': { title: 'Projects', parent: 'Workspace', module: 'project' },
  '/tasks': { title: 'Tasks', parent: 'Workspace', module: 'task' },
  '/documents': { title: 'Documents', parent: 'Workspace', module: 'doc' },
  '/whiteboards': { title: 'Whiteboards', parent: 'Studio', module: 'board' },
  '/code': { title: 'Code workspace', parent: 'Studio', module: 'code' },
  '/meetings': { title: 'Team & meetings', parent: 'Studio', module: 'meet' },
  '/settings': { title: 'Settings', parent: 'Account', module: 'project' },
  '/collaborative-editor-test': { title: 'Documents', parent: 'Workspace', module: 'doc' },
};

const pop = {
  initial: { opacity: 0, y: -8, scale: 0.96 },
  animate: { opacity: 1, y: 0, scale: 1 },
  exit: { opacity: 0, y: -6, scale: 0.97 },
  transition: { type: 'spring', stiffness: 460, damping: 32 },
};

const IconButton = ({ children, className = '', ...props }) => (
  <motion.button
    whileHover={{ scale: 1.06 }}
    whileTap={{ scale: 0.9 }}
    className={`relative flex h-10 w-10 cursor-pointer items-center justify-center rounded-[12px] text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)] ${className}`}
    {...props}
  >
    {children}
  </motion.button>
);

const MenuItem = ({ icon: Icon, children, danger = false, ...props }) => (
  <button
    className={`flex w-full cursor-pointer items-center gap-3 rounded-[10px] px-3 py-2.5 text-left text-[15px] font-medium transition-colors ${
      danger
        ? 'text-[var(--error)] hover:bg-[var(--error-soft)]'
        : 'text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]'
    }`}
    {...props}
  >
    <Icon className="h-[18px] w-[18px]" /> {children}
  </button>
);

export const Navbar = ({ onOpenMobileMenu }) => {
  const { user, isAuthenticated, logout } = useAuth();
  const { isDark, cycleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isCreateProjectOpen, setIsCreateProjectOpen] = useState(false);

  // Ctrl/⌘+K opens search (GlobalSearch itself handles closing it).
  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k' && !isSearchOpen) {
        e.preventDefault();
        setIsSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isSearchOpen]);

  const resolveMeta = () => {
    const path = location.pathname;
    if (PAGE_META[path]) return PAGE_META[path];
    if (path.startsWith('/projects/') && path.includes('/boards/')) {
      return { title: 'Whiteboard', parent: 'Projects', module: 'board' };
    }
    if (path.startsWith('/projects/')) return { title: 'Project workspace', parent: 'Projects', module: 'project' };
    return { title: 'ConvergeDesk', parent: 'Workspace', module: 'project' };
  };

  const meta = resolveMeta();
  const initial = (user?.username?.[0] || user?.email?.[0] || 'U').toUpperCase();

  return (
    <>
      <header
        data-module={meta.module}
        className="sticky top-0 z-30 flex h-[72px] shrink-0 select-none items-center gap-3 border-b border-[var(--border-subtle)] bg-[var(--surface-glass)] px-4 backdrop-blur-xl md:px-8"
      >
        <div className="flex min-w-0 items-center gap-3">
          <IconButton onClick={onOpenMobileMenu} className="md:hidden" aria-label="Open sidebar menu">
            <Menu className="h-5 w-5" />
          </IconButton>
          <div className="flex min-w-0 items-center gap-2">
            <span className="hidden text-[15px] font-medium text-[var(--text-muted)] sm:inline">{meta.parent}</span>
            <ChevronRight className="hidden h-4 w-4 text-[var(--border-strong)] sm:block" />
            <AnimatePresence mode="wait" initial={false}>
              <motion.h1
                key={meta.title}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18 }}
                className="flex items-center gap-2.5 truncate font-display text-[19px] font-bold tracking-[-0.025em] text-[var(--text-primary)]"
              >
                <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[var(--mod)]" />
                {meta.title}
              </motion.h1>
            </AnimatePresence>
          </div>
        </div>

        {/* Command search */}
        <div className="hidden flex-1 justify-center lg:flex">
          <motion.button
            whileHover={{ scale: 1.015 }}
            whileTap={{ scale: 0.985 }}
            onClick={() => setIsSearchOpen(true)}
            className="group flex h-11 w-full max-w-md cursor-pointer items-center gap-3 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-raised)] px-4 text-[var(--text-muted)] shadow-[var(--shadow-xs)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--surface)]"
          >
            <Search className="h-[18px] w-[18px] shrink-0 transition-colors group-hover:text-[var(--accent)]" />
            <span className="flex-1 text-left text-[15px]">Search projects, tasks, docs…</span>
            <kbd className="rounded-[7px] border border-[var(--border-subtle)] bg-[var(--surface)] px-2 py-0.5 font-mono text-[12px]">
              ⌘K
            </kbd>
          </motion.button>
        </div>

        <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
          <IconButton onClick={() => setIsSearchOpen(true)} className="lg:hidden" aria-label="Search">
            <Search className="h-5 w-5" />
          </IconButton>

          <IconButton
            onClick={cycleTheme}
            title={`Switch to ${isDark ? 'light' : 'dark'} mode`}
            aria-label="Toggle color theme"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={isDark ? 'moon' : 'sun'}
                initial={{ rotate: -90, scale: 0.4, opacity: 0 }}
                animate={{ rotate: 0, scale: 1, opacity: 1 }}
                exit={{ rotate: 90, scale: 0.4, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="flex"
              >
                {isDark ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
              </motion.span>
            </AnimatePresence>
          </IconButton>

          {isAuthenticated && (
            <Button
              size="sm"
              variant="primary"
              leftIcon={<Plus className="h-4 w-4" strokeWidth={2.4} />}
              onClick={() => setIsCreateProjectOpen(true)}
              className="hidden sm:inline-flex"
            >
              New project
            </Button>
          )}

          <div className="relative">
            <IconButton
              onClick={() => {
                setIsNotificationsOpen(!isNotificationsOpen);
                setIsUserMenuOpen(false);
              }}
              aria-label="Notifications"
            >
              <Bell className="h-5 w-5" />
            </IconButton>

            <AnimatePresence>
              {isNotificationsOpen && (
                <>
                  <div className="fixed inset-0 z-30" onClick={() => setIsNotificationsOpen(false)} />
                  <motion.div
                    {...pop}
                    style={{ transformOrigin: 'top right' }}
                    className="absolute right-0 z-40 mt-3 w-80 overflow-hidden rounded-[18px] border border-[var(--border-subtle)] bg-[var(--surface)] shadow-[var(--shadow-menu)]"
                  >
                    <div className="border-b border-[var(--border-subtle)] px-5 py-3.5">
                      <span className="font-display text-[16px] font-semibold">Notifications</span>
                    </div>
                    <div className="px-5 py-10 text-center">
                      <span className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-[14px] bg-[var(--success-soft)] text-[var(--success)]">
                        <CheckCheck className="h-6 w-6" />
                      </span>
                      <p className="text-[16px] font-semibold text-[var(--text-primary)]">You're all caught up</p>
                      <p className="mt-1 text-[14px] text-[var(--text-muted)]">Project updates will appear here.</p>
                    </div>
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>

          {isAuthenticated && user ? (
            <div className="relative">
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => {
                  setIsUserMenuOpen(!isUserMenuOpen);
                  setIsNotificationsOpen(false);
                }}
                className="flex h-11 cursor-pointer items-center gap-2.5 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-raised)] py-1 pl-1 pr-1 transition-colors hover:border-[var(--border-strong)] sm:pr-4"
                aria-label="Account menu"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--accent)] font-display text-[15px] font-bold text-[var(--accent-contrast)]">
                  {initial}
                </span>
                <span className="hidden max-w-[110px] truncate text-[15px] font-semibold text-[var(--text-primary)] sm:inline">
                  {user?.username || 'Member'}
                </span>
              </motion.button>

              <AnimatePresence>
                {isUserMenuOpen && (
                  <>
                    <div className="fixed inset-0 z-30" onClick={() => setIsUserMenuOpen(false)} />
                    <motion.div
                      {...pop}
                      style={{ transformOrigin: 'top right' }}
                      className="absolute right-0 z-40 mt-3 w-64 overflow-hidden rounded-[18px] border border-[var(--border-subtle)] bg-[var(--surface)] p-2 shadow-[var(--shadow-menu)]"
                    >
                      <div className="px-3 pb-3 pt-2">
                        <p className="text-[16px] font-semibold text-[var(--text-primary)]">{user?.username || 'Member'}</p>
                        <p className="truncate text-[14px] text-[var(--text-muted)]">{user?.email}</p>
                      </div>
                      <div className="border-t border-[var(--border-subtle)] py-1.5">
                        <MenuItem
                          icon={FolderKanban}
                          onClick={() => {
                            navigate('/projects');
                            setIsUserMenuOpen(false);
                          }}
                        >
                          My projects
                        </MenuItem>
                        <MenuItem
                          icon={Settings}
                          onClick={() => {
                            navigate('/settings');
                            setIsUserMenuOpen(false);
                          }}
                        >
                          Settings
                        </MenuItem>
                      </div>
                      <div className="border-t border-[var(--border-subtle)] pt-1.5">
                        <MenuItem
                          icon={LogOut}
                          danger
                          onClick={async () => {
                            setIsUserMenuOpen(false);
                            await logout();
                            navigate('/landing');
                          }}
                        >
                          Sign out
                        </MenuItem>
                      </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <Button size="sm" variant="primary" onClick={() => navigate('/login')}>
              Sign in
            </Button>
          )}
        </div>
      </header>

      <GlobalSearch isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />

      <CreateProjectModal
        isOpen={isCreateProjectOpen}
        onClose={() => setIsCreateProjectOpen(false)}
        onCreated={() => navigate('/projects')}
      />
    </>
  );
};
