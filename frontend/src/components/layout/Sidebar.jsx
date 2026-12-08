import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  FolderKanban,
  ListChecks,
  FileText,
  Code2,
  Shapes,
  Video,
  Settings,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { BrandMark } from '../../pages/LandingPage';

const NAV_GROUPS = [
  {
    label: 'Workspace',
    items: [
      { name: 'Dashboard', href: '/', icon: LayoutDashboard, end: true },
      { name: 'Projects', href: '/projects', icon: FolderKanban },
      { name: 'Tasks', href: '/tasks', icon: ListChecks },
      { name: 'Documents', href: '/documents', icon: FileText },
    ],
  },
  {
    label: 'Studio',
    items: [
      { name: 'Whiteboards', href: '/whiteboards', icon: Shapes },
      { name: 'Code workspace', href: '/code', icon: Code2 },
      { name: 'Team & meetings', href: '/meetings', icon: Video },
    ],
  },
  {
    label: 'Account',
    items: [{ name: 'Settings', href: '/settings', icon: Settings }],
  },
];

export const Sidebar = ({ isCollapsed, onToggleCollapse, onCloseMobile }) => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await logout();
    navigate('/landing');
  };

  return (
    <aside
      className={`relative z-20 flex h-dvh flex-col border-r border-[var(--border-subtle)] bg-[var(--surface)] text-[var(--text-secondary)] transition-[width] duration-200 select-none ${
        isCollapsed ? 'w-[72px]' : 'w-[252px]'
      }`}
    >
      {/* Brand */}
      <div
        className={`flex h-16 shrink-0 items-center border-b border-[var(--border-subtle)] ${
          isCollapsed ? 'justify-center px-2' : 'justify-between px-4'
        }`}
      >
        <NavLink
          to="/"
          onClick={onCloseMobile}
          className="flex items-center gap-2.5 overflow-hidden focus:outline-none"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] bg-[var(--ink)] text-[var(--on-ink)]">
            <BrandMark size={16} />
          </span>
          {!isCollapsed && (
            <span className="font-display text-[16px] font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
              ConvergeDesk
            </span>
          )}
        </NavLink>

        {!isCollapsed && (
          <button
            onClick={onToggleCollapse}
            className="hidden h-8 w-8 cursor-pointer items-center justify-center rounded-[5px] text-[var(--text-muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)] md:flex"
            title="Collapse sidebar"
            aria-label="Collapse sidebar"
          >
            <PanelLeftClose className="h-4 w-4" />
          </button>
        )}
      </div>

      {isCollapsed && (
        <div className="hidden justify-center border-b border-[var(--border-subtle)] py-2 md:flex">
          <button
            onClick={onToggleCollapse}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[5px] text-[var(--text-muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]"
            title="Expand sidebar"
            aria-label="Expand sidebar"
          >
            <PanelLeftOpen className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 pb-4 pt-3">
        {NAV_GROUPS.map((group) => (
          <div key={group.label} className="mt-5 first:mt-2">
            {!isCollapsed && (
              <p className="px-2.5 pb-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.1em] text-[var(--text-muted)]">
                {group.label}
              </p>
            )}
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.name}
                    to={item.href}
                    end={item.end}
                    onClick={onCloseMobile}
                    title={isCollapsed ? item.name : undefined}
                    className={({ isActive }) =>
                      `group relative flex cursor-pointer items-center gap-2.5 rounded-[6px] font-display text-[14px] transition-colors duration-150 ${
                        isCollapsed ? 'h-10 justify-center' : 'h-10 px-3'
                      } ${
                        isActive
                          ? 'bg-[var(--accent-soft)] font-medium text-[var(--accent-strong)]'
                          : 'font-normal text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <Icon
                          className={`h-[16px] w-[16px] shrink-0 transition-colors ${
                            isActive
                              ? 'text-[var(--accent)]'
                              : 'text-[var(--text-muted)] group-hover:text-[var(--text-primary)]'
                          }`}
                          strokeWidth={1.65}
                        />
                        {!isCollapsed && <span className="truncate">{item.name}</span>}
                      </>
                    )}
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer / account */}
      <div className="shrink-0 border-t border-[var(--border-subtle)] p-3">
        {isAuthenticated && user ? (
          isCollapsed ? (
            <button
              onClick={handleSignOut}
              className="flex h-9 w-full cursor-pointer items-center justify-center rounded-[5px] border border-[var(--border-subtle)] bg-[var(--surface-raised)] font-display text-[13px] font-bold text-[var(--accent)]"
              title={`${user.username} · sign out`}
            >
              {(user?.username?.[0] || user?.email?.[0] || 'U').toUpperCase()}
            </button>
          ) : (
            <div className="flex items-center gap-2.5 rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-transparent p-2">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[4px] bg-[var(--ink)] font-mono text-[12px] font-medium text-[var(--on-ink)]">
                {(user?.username?.[0] || user?.email?.[0] || 'U').toUpperCase()}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-display text-[13px] font-semibold text-[var(--text-primary)]">
                  {user?.username || 'Member'}
                </p>
                <p className="truncate text-[11px] text-[var(--text-muted)]">
                  {user?.email || 'Signed in'}
                </p>
              </div>
              <button
                onClick={handleSignOut}
                className="cursor-pointer rounded-[4px] p-1.5 text-[var(--text-muted)] transition-colors hover:bg-[var(--error-soft)] hover:text-[var(--error)]"
                title="Sign out"
                aria-label="Sign out"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          )
        ) : (
          <button
            onClick={() => navigate('/login')}
            className="flex h-10 w-full cursor-pointer items-center justify-center rounded-[var(--radius-control)] bg-[var(--ink)] font-display text-[13px] font-semibold text-[var(--on-ink)]"
          >
            {isCollapsed ? 'In' : 'Sign in'}
          </button>
        )}
      </div>
    </aside>
  );
};
