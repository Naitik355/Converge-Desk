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
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { BrandMark, BrandWord } from '../common/BrandMark';

const NAV_GROUPS = [
  {
    label: 'Workspace',
    items: [
      { name: 'Dashboard', href: '/', icon: LayoutDashboard, end: true, module: 'project' },
      { name: 'Projects', href: '/projects', icon: FolderKanban, module: 'project' },
      { name: 'Tasks', href: '/tasks', icon: ListChecks, module: 'task' },
      { name: 'Documents', href: '/documents', icon: FileText, module: 'doc' },
    ],
  },
  {
    label: 'Studio',
    items: [
      { name: 'Whiteboards', href: '/whiteboards', icon: Shapes, module: 'board' },
      { name: 'Code workspace', href: '/code', icon: Code2, module: 'code' },
      { name: 'Team & meetings', href: '/meetings', icon: Video, module: 'meet' },
    ],
  },
  {
    label: 'Account',
    items: [{ name: 'Settings', href: '/settings', icon: Settings, module: 'project' }],
  },
];

const labelMotion = {
  initial: { opacity: 0, x: -6 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -6 },
  transition: { duration: 0.18 },
};

const NavItem = ({ item, isCollapsed, onClick }) => {
  const Icon = item.icon;
  return (
    <NavLink
      to={item.href}
      end={item.end}
      onClick={onClick}
      data-module={item.module}
      title={isCollapsed ? item.name : undefined}
      className={`group relative flex items-center rounded-[13px] outline-none ${
        isCollapsed ? 'h-12 justify-center' : 'h-12 gap-3 px-2.5'
      }`}
    >
      {({ isActive }) => (
        <>
          {isActive && (
            <motion.span
              layoutId="nav-active"
              transition={{ type: 'spring', stiffness: 460, damping: 38 }}
              className="absolute inset-0 rounded-[13px] bg-[var(--mod-soft)] ring-1 ring-inset ring-[var(--mod-line)]"
            />
          )}
          {!isActive && (
            <span className="absolute inset-0 rounded-[13px] bg-[var(--surface-hover)] opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100" />
          )}
          <motion.span
            whileHover={{ scale: 1.08, rotate: -4 }}
            whileTap={{ scale: 0.92 }}
            transition={{ type: 'spring', stiffness: 450, damping: 18 }}
            className={`relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] transition-colors duration-200 ${
              isActive
                ? 'bg-[var(--mod)] text-white shadow-[0_6px_14px_-6px_var(--mod)]'
                : 'bg-[var(--mod-soft)] text-[var(--mod-ink)]'
            }`}
          >
            <Icon className="h-[18px] w-[18px]" strokeWidth={2.1} />
          </motion.span>
          <AnimatePresence initial={false}>
            {!isCollapsed && (
              <motion.span
                {...labelMotion}
                className={`relative z-10 truncate text-[15px] ${
                  isActive
                    ? 'font-semibold text-[var(--text-primary)]'
                    : 'font-medium text-[var(--text-secondary)] group-hover:text-[var(--text-primary)]'
                }`}
              >
                {item.name}
              </motion.span>
            )}
          </AnimatePresence>
        </>
      )}
    </NavLink>
  );
};

export const Sidebar = ({ isCollapsed, onToggleCollapse, onCloseMobile }) => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await logout();
    navigate('/landing');
  };

  const initial = (user?.username?.[0] || user?.email?.[0] || 'U').toUpperCase();

  return (
    <motion.aside
      initial={false}
      animate={{ width: isCollapsed ? 88 : 288 }}
      transition={{ type: 'spring', stiffness: 380, damping: 36 }}
      className="relative z-20 flex h-screen select-none flex-col border-r border-[var(--border-subtle)] bg-[var(--surface)]"
    >
      {/* Brand */}
      <div
        className={`flex h-[72px] shrink-0 items-center ${
          isCollapsed ? 'justify-center px-2' : 'justify-between px-5'
        }`}
      >
        <NavLink to="/" onClick={onCloseMobile} className="flex items-center gap-3 outline-none">
          <motion.span whileHover={{ rotate: -8, scale: 1.05 }} transition={{ type: 'spring', stiffness: 360, damping: 14 }}>
            <BrandMark size={38} />
          </motion.span>
          {!isCollapsed && <BrandWord />}
        </NavLink>
        {!isCollapsed && (
          <button
            onClick={onToggleCollapse}
            className="hidden h-9 w-9 cursor-pointer items-center justify-center rounded-[10px] text-[var(--text-muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)] md:flex"
            title="Collapse sidebar"
            aria-label="Collapse sidebar"
          >
            <PanelLeftClose className="h-[18px] w-[18px]" />
          </button>
        )}
      </div>

      {isCollapsed && (
        <div className="hidden justify-center pb-2 md:flex">
          <button
            onClick={onToggleCollapse}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-[10px] text-[var(--text-muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]"
            title="Expand sidebar"
            aria-label="Expand sidebar"
          >
            <PanelLeftOpen className="h-[18px] w-[18px]" />
          </button>
        </div>
      )}

      {/* Create */}
      <div className={isCollapsed ? 'px-3 pb-2' : 'px-4 pb-2'}>
        <motion.button
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.96 }}
          onClick={() => {
            navigate('/projects');
            onCloseMobile?.();
          }}
          className="cd-sheen relative flex h-12 w-full cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-[13px] bg-[var(--ink)] text-[15px] font-semibold text-[var(--on-ink)] shadow-[var(--shadow-sm)] transition-colors hover:bg-[var(--ink-hover)]"
          title="Go to projects"
        >
          <Plus className="h-[18px] w-[18px] shrink-0" strokeWidth={2.4} />
          {!isCollapsed && <span>New project</span>}
        </motion.button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto overflow-x-hidden px-3 pb-4 pt-2">
        {NAV_GROUPS.map((group) => (
          <div key={group.label} className="mt-5 first:mt-2">
            {!isCollapsed ? (
              <p className="px-3 pb-2 text-[13px] font-semibold text-[var(--text-muted)]">{group.label}</p>
            ) : (
              <div className="mx-auto mb-2 h-px w-6 bg-[var(--border-subtle)]" />
            )}
            <div className="space-y-1">
              {group.items.map((item) => (
                <NavItem key={item.name} item={item} isCollapsed={isCollapsed} onClick={onCloseMobile} />
              ))}
            </div>
          </div>
        ))}
      </nav>

      {/* Account */}
      <div className="shrink-0 border-t border-[var(--border-subtle)] p-3">
        {isAuthenticated && user ? (
          isCollapsed ? (
            <button
              onClick={handleSignOut}
              className="flex h-11 w-full cursor-pointer items-center justify-center rounded-[13px] bg-[var(--accent-soft)] font-display text-[15px] font-bold text-[var(--accent)] transition-colors hover:bg-[var(--error-soft)] hover:text-[var(--error)]"
              title={`${user.username} · sign out`}
            >
              {initial}
            </button>
          ) : (
            <div className="flex items-center gap-3 rounded-[14px] bg-[var(--surface-raised)] p-2.5 ring-1 ring-inset ring-[var(--border-subtle)]">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[11px] bg-[var(--accent)] font-display text-[16px] font-bold text-[var(--accent-contrast)]">
                {initial}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[14.5px] font-semibold text-[var(--text-primary)]">
                  {user?.username || 'Member'}
                </p>
                <p className="truncate text-[13px] text-[var(--text-muted)]">{user?.email || 'Signed in'}</p>
              </div>
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={handleSignOut}
                className="cursor-pointer rounded-[9px] p-2 text-[var(--text-muted)] transition-colors hover:bg-[var(--error-soft)] hover:text-[var(--error)]"
                title="Sign out"
                aria-label="Sign out"
              >
                <LogOut className="h-[18px] w-[18px]" />
              </motion.button>
            </div>
          )
        ) : (
          <button
            onClick={() => navigate('/login')}
            className="flex h-11 w-full cursor-pointer items-center justify-center rounded-[13px] bg-[var(--ink)] text-[15px] font-semibold text-[var(--on-ink)]"
          >
            {isCollapsed ? 'In' : 'Sign in'}
          </button>
        )}
      </div>
    </motion.aside>
  );
};
