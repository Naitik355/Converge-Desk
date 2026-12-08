import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  FolderKanban,
  CheckSquare,
  Presentation,
  Code2,
  Video,
  Settings,
  FileText,
  X,
  ArrowRight,
  Home,
} from 'lucide-react';
import { listProjects } from '../../api/projects';

const QUICK_NAV = [
  { label: 'Dashboard', path: '/', icon: Home },
  { label: 'Projects', path: '/projects', icon: FolderKanban },
  { label: 'Tasks', path: '/tasks', icon: CheckSquare },
  { label: 'Documents', path: '/documents', icon: FileText },
  { label: 'Whiteboards', path: '/whiteboards', icon: Presentation },
  { label: 'Code workspace', path: '/code', icon: Code2 },
  { label: 'Team & meetings', path: '/meetings', icon: Video },
  { label: 'Settings', path: '/settings', icon: Settings },
];

export const GlobalSearch = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const [projects, setProjects] = useState([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    if (isOpen) {
      listProjects().then(setProjects).catch(() => setProjects([]));
    } else {
      setQuery('');
      setActiveIndex(0);
    }
  }, [isOpen]);

  const filteredProjects = useMemo(
    () =>
      projects.filter(
        (p) =>
          p.name.toLowerCase().includes(query.toLowerCase()) ||
          (p.description && p.description.toLowerCase().includes(query.toLowerCase()))
      ),
    [projects, query]
  );

  const filteredNav = useMemo(
    () => QUICK_NAV.filter((item) => item.label.toLowerCase().includes(query.toLowerCase())),
    [query]
  );

  const flatResults = useMemo(() => {
    const items = [];
    filteredNav.forEach((item) => items.push({ type: 'nav', path: item.path }));
    filteredProjects.forEach((p) => items.push({ type: 'project', path: `/projects/${p.id}` }));
    return items;
  }, [filteredNav, filteredProjects]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (flatResults.length ? (prev + 1) % flatResults.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) =>
          flatResults.length ? (prev - 1 + flatResults.length) % flatResults.length : 0
        );
      } else if (e.key === 'Enter' && flatResults[activeIndex]) {
        e.preventDefault();
        navigate(flatResults[activeIndex].path);
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, flatResults, activeIndex, navigate]);

  if (!isOpen) return null;

  const handleSelect = (path) => {
    navigate(path);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[55] overflow-y-auto" role="dialog" aria-modal="true" aria-label="Workspace search">
      <div
        className="animate-in fade-in fixed inset-0 bg-[#141311]/55 backdrop-blur-[2px] duration-150"
        onClick={onClose}
      />
      <div className="flex min-h-full items-start justify-center p-4 pt-[12vh] sm:p-6">
        <div className="animate-in fade-in zoom-in-95 relative w-full max-w-xl overflow-hidden rounded-[var(--radius-panel)] border border-[var(--border-subtle)] bg-[var(--surface)] shadow-[var(--shadow-menu)] duration-150">
          <div className="flex items-center gap-3 border-b border-[var(--border-subtle)] px-4">
            <Search className="h-4 w-4 shrink-0 text-[var(--text-muted)]" />
            <input
              type="text"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Jump to a page or project…"
              className="w-full bg-transparent py-3.5 text-[14px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                className="cursor-pointer rounded-md p-1 text-[var(--text-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]"
                aria-label="Clear search"
              >
                <X className="h-4 w-4" />
              </button>
            )}
            <kbd className="hidden shrink-0 rounded-[4px] border border-[var(--border-subtle)] bg-[var(--surface-inset)] px-1.5 py-0.5 font-mono text-[12px] text-[var(--text-muted)] sm:block">
              ESC
            </kbd>
          </div>

          <div className="max-h-[400px] space-y-4 overflow-y-auto p-2.5">
            {filteredNav.length > 0 && (
              <div>
                <p className="px-2.5 py-1 text-[12px] font-medium text-[var(--text-muted)]">
                  Pages
                </p>
                <div className="space-y-0.5">
                  {filteredNav.map((item, idx) => {
                    const Icon = item.icon;
                    const isSelected = activeIndex === idx;
                    return (
                      <button
                        key={item.path}
                        onMouseEnter={() => setActiveIndex(idx)}
                        onClick={() => handleSelect(item.path)}
                        className={`group flex w-full cursor-pointer items-center justify-between rounded-[6px] px-2.5 py-2 text-left text-[14px] transition-colors ${
                          isSelected
                            ? 'bg-[var(--surface-hover)] text-[var(--text-primary)]'
                            : 'text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          <Icon
                            className={`h-4 w-4 ${
                              isSelected ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]'
                            }`}
                          />
                          {item.label}
                        </span>
                        <ArrowRight
                          className={`h-3.5 w-3.5 text-[var(--accent)] transition-opacity ${
                            isSelected ? 'opacity-100' : 'opacity-0'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {projects.length > 0 && (
              <div>
                <p className="px-2.5 py-1 text-[12px] font-medium text-[var(--text-muted)]">
                  Projects ({filteredProjects.length})
                </p>
                {filteredProjects.length === 0 ? (
                  <p className="px-2.5 py-2 text-xs text-[var(--text-muted)]">
                    No projects match “{query}”.
                  </p>
                ) : (
                  <div className="space-y-0.5">
                    {filteredProjects.map((project, pIdx) => {
                      const flatIdx = filteredNav.length + pIdx;
                      const isSelected = activeIndex === flatIdx;
                      return (
                        <button
                          key={project.id}
                          onMouseEnter={() => setActiveIndex(flatIdx)}
                          onClick={() => handleSelect(`/projects/${project.id}`)}
                          className={`group flex w-full cursor-pointer items-center justify-between gap-3 rounded-[6px] px-2.5 py-2 text-left transition-colors ${
                            isSelected
                              ? 'bg-[var(--surface-hover)]'
                              : 'hover:bg-[var(--surface-hover)]'
                          }`}
                        >
                          <span className="flex min-w-0 items-center gap-2.5">
                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[5px] border border-[var(--border-subtle)] bg-[var(--surface-inset)] font-display text-[13px] font-bold text-[var(--accent)]">
                              {(project?.name?.[0] || 'P').toUpperCase()}
                            </span>
                            <span className="min-w-0">
                              <span className="block truncate text-[14px] font-medium text-[var(--text-primary)]">
                                {project.name}
                              </span>
                              {project.description && (
                                <span className="block truncate text-[13px] text-[var(--text-muted)]">
                                  {project.description}
                                </span>
                              )}
                            </span>
                          </span>
                          <span className="shrink-0 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-inset)] px-2 py-0.5 text-[12px] font-medium capitalize text-[var(--text-muted)]">
                            {project.role || 'member'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {filteredNav.length === 0 && filteredProjects.length === 0 && (
              <div className="px-3 py-10 text-center">
                <p className="text-[14px] font-medium text-[var(--text-primary)]">No results</p>
                <p className="mt-1 text-xs text-[var(--text-muted)]">Nothing matches “{query}”.</p>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between border-t border-[var(--border-subtle)] bg-[var(--surface-raised)] px-4 py-2 text-[12px] text-[var(--text-muted)]">
            <div className="flex items-center gap-3">
              <span>↑↓ Navigate</span>
              <span>↵ Open</span>
            </div>
            <span>⌘K to toggle</span>
          </div>
        </div>
      </div>
    </div>
  );
};
