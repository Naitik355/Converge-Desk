import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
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
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { Button } from '../common/Button';
import { GlobalSearch } from '../common/GlobalSearch';
import { CreateProjectModal } from '../projects/CreateProjectModal';

const PAGE_META = {
  '/': { title: 'Dashboard', parent: 'Workspace' },
  '/dashboard': { title: 'Dashboard', parent: 'Workspace' },
  '/projects': { title: 'Projects', parent: 'Workspace' },
  '/tasks': { title: 'Tasks', parent: 'Workspace' },
  '/documents': { title: 'Documents', parent: 'Workspace' },
  '/whiteboards': { title: 'Whiteboards', parent: 'Studio' },
  '/code': { title: 'Code workspace', parent: 'Studio' },
  '/meetings': { title: 'Team & meetings', parent: 'Studio' },
  '/settings': { title: 'Settings', parent: 'Account' },
  '/collaborative-editor-test': { title: 'Documents', parent: 'Workspace' },
};

export const Navbar = ({ onOpenMobileMenu }) => {
  const { user, isAuthenticated, logout } = useAuth();
  const { isDark, cycleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isCreateProjectOpen, setIsCreateProjectOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const resolveMeta = () => {
    const path = location.pathname;
    if (PAGE_META[path]) return PAGE_META[path];
    if (path.startsWith('/projects/') && path.includes('/boards/')) {
      return { title: 'Whiteboard', parent: 'Projects' };
    }
    if (path.startsWith('/projects/')) return { title: 'Project workspace', parent: 'Projects' };
    return { title: 'ConvergeDesk', parent: 'Workspace' };
  };

  const meta = resolveMeta();

  return (
    <>
      <header className="sticky top-0 z-30 flex h-16 shrink-0 select-none items-center gap-3 border-b border-[var(--border-subtle)] bg-[var(--surface-glass)] px-4 backdrop-blur-xl md:px-6">
        {/* Left: menu + breadcrumb */}
        <div className="flex min-w-0 items-center gap-2">
          <button
            onClick={onOpenMobileMenu}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[5px] text-[var(--text-muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)] md:hidden"
            aria-label="Open sidebar menu"
          >
            <Menu className="h-4 w-4" />
          </button>
          <div className="flex min-w-0 items-center gap-2">
            <span className="hidden font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--text-muted)] sm:inline">
              {meta.parent}
            </span>
            <ChevronRight className="hidden h-3 w-3 text-[var(--border-strong)] sm:block" />
            <h1 className="truncate font-display text-[15px] font-semibold tracking-[-0.015em] text-[var(--text-primary)]">
              {meta.title}
            </h1>
          </div>
        </div>

        {/* Center: command search */}
        <div className="hidden flex-1 justify-center xl:flex">
          <button
            onClick={() => setIsSearchOpen(true)}
            className="group flex h-9 w-full max-w-sm cursor-pointer items-center gap-2.5 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-raised)]/60 px-3.5 text-[var(--text-muted)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--surface-raised)]"
          >
            <Search className="h-3.5 w-3.5 shrink-0 transition-colors group-hover:text-[var(--accent)]" />
            <span className="flex-1 text-left text-[13.5px]">Search workspace…</span>
            <kbd className="rounded-[3px] border border-[var(--border-subtle)] bg-[var(--surface)] px-1.5 py-0.5 font-mono text-[11px] tracking-[0.04em]">
              ⌘K
            </kbd>
          </button>
        </div>

        {/* Right: utilities */}
        <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
          <button
            onClick={() => setIsSearchOpen(true)}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-[5px] text-[var(--text-muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)] xl:hidden"
            aria-label="Search"
          >
            <Search className="h-4 w-4" />
          </button>

          <button
            onClick={cycleTheme}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-[5px] text-[var(--text-muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]"
            title={`Switch to ${isDark ? 'light' : 'dark'} mode`}
            aria-label="Toggle color theme"
          >
            {isDark ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          </button>

          {isAuthenticated && (
            <Button
              size="sm"
              variant="primary"
              leftIcon={<Plus className="h-3.5 w-3.5" />}
              onClick={() => setIsCreateProjectOpen(true)}
              aria-label="New project"
              className="hidden sm:inline-flex md:px-2.5! xl:px-3.5!"
            >
              <span className="hidden xl:inline">New project</span>
            </Button>
          )}

          <div className="relative">
            <button
              onClick={() => {
                setIsNotificationsOpen(!isNotificationsOpen);
                setIsUserMenuOpen(false);
              }}
              className="relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-[5px] text-[var(--text-muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]"
              aria-label="Notifications"
            >
              <Bell className="h-4 w-4" />
              <span className="absolute right-[7px] top-[7px] h-1.5 w-1.5 rounded-full bg-[var(--accent)] ring-2 ring-[var(--surface)]" />
            </button>

            {isNotificationsOpen && (
              <>
                <div className="fixed inset-0 z-30" onClick={() => setIsNotificationsOpen(false)} />
                <div className="animate-in fade-in zoom-in-95 absolute right-0 z-40 mt-2 w-72 overflow-hidden rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--surface)] shadow-[var(--shadow-menu)] duration-150">
                  <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-4 py-2.5">
                    <span className="sx-eyebrow">Notifications</span>
                    <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--surface-inset)] px-2 py-0.5 text-[11px] font-semibold text-[var(--text-muted)]">
                      Inbox
                    </span>
                  </div>
                  <div className="px-4 py-8 text-center">
                    <Bell className="mx-auto mb-2 h-5 w-5 text-[var(--text-muted)]" />
                    <p className="font-display text-[13px] font-semibold text-[var(--text-primary)]">
                      You're all caught up
                    </p>
                    <p className="mt-0.5 text-[12px] text-[var(--text-muted)]">
                      Project updates will appear here.
                    </p>
                  </div>
                </div>
              </>
            )}
          </div>

          {isAuthenticated && user ? (
            <div className="relative">
              <button
                onClick={() => {
                  setIsUserMenuOpen(!isUserMenuOpen);
                  setIsNotificationsOpen(false);
                }}
                className="flex h-9 cursor-pointer items-center gap-2 rounded-[5px] border border-[var(--border-subtle)] bg-transparent pl-1 pr-1 transition-colors hover:border-[var(--border-strong)] sm:pr-2.5"
                aria-label="Account menu"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-[3px] bg-[var(--ink)] font-mono text-[11px] font-medium text-[var(--on-ink)]">
                  {(user?.username?.[0] || user?.email?.[0] || 'U').toUpperCase()}
                </span>
                <span className="hidden max-w-[90px] truncate font-display text-[12px] font-semibold text-[var(--text-primary)] sm:inline">
                  {user?.username || 'Member'}
                </span>
              </button>

              {isUserMenuOpen && (
                <>
                  <div className="fixed inset-0 z-30" onClick={() => setIsUserMenuOpen(false)} />
                  <div className="animate-in fade-in zoom-in-95 absolute right-0 z-40 mt-2 w-56 overflow-hidden rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--surface)] p-1.5 shadow-[var(--shadow-menu)] duration-150">
                    <div className="border-b border-[var(--border-subtle)] px-2.5 py-2">
                      <p className="font-display text-[13px] font-semibold text-[var(--text-primary)]">
                        {user?.username || 'Member'}
                      </p>
                      <p className="truncate text-[12px] text-[var(--text-muted)]">{user?.email}</p>
                    </div>
                    <div className="py-1">
                      <button
                        onClick={() => {
                          navigate('/projects');
                          setIsUserMenuOpen(false);
                        }}
                        className="flex w-full cursor-pointer items-center gap-2 rounded-[5px] px-2.5 py-1.5 text-[13px] text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]"
                      >
                        <FolderKanban className="h-3.5 w-3.5" /> My projects
                      </button>
                      <button
                        onClick={() => {
                          navigate('/settings');
                          setIsUserMenuOpen(false);
                        }}
                        className="flex w-full cursor-pointer items-center gap-2 rounded-[5px] px-2.5 py-1.5 text-[13px] text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]"
                      >
                        <Settings className="h-3.5 w-3.5" /> Settings
                      </button>
                    </div>
                    <div className="border-t border-[var(--border-subtle)] pt-1">
                      <button
                        onClick={async () => {
                          setIsUserMenuOpen(false);
                          await logout();
                          navigate('/landing');
                        }}
                        className="flex w-full cursor-pointer items-center gap-2 rounded-[5px] px-2.5 py-1.5 text-[13px] font-medium text-[var(--error)] transition-colors hover:bg-[var(--error-soft)]"
                      >
                        <LogOut className="h-3.5 w-3.5" /> Sign out
                      </button>
                    </div>
                  </div>
                </>
              )}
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
