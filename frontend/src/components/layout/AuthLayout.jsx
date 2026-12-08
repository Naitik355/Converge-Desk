import React from 'react';
import { Link } from 'react-router-dom';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { BrandMark } from '../../pages/LandingPage';
import { useDesignKitSuppressed } from '../../utils/designKitStyles';

const MODULES = [
  ['Documents', 'Real-time Yjs & Quill editing with DOCX/PDF import'],
  ['Whiteboards', 'Multiplayer Excalidraw canvases'],
  ['Task Boards', 'Project-scoped Kanban, priorities, and deadlines'],
  ['Code & Huddles', 'In-browser Monaco editor with persistent LiveKit calls'],
];

export const AuthLayout = ({ eyebrow, title, description, children, footer }) => {
  useDesignKitSuppressed();
  const { isDark, cycleTheme } = useTheme();

  return (
    <div className="min-h-dvh bg-[var(--canvas)] text-[var(--text-primary)] lg:grid lg:grid-cols-[1.05fr_1fr]">
      {/* Left studio panel */}
      <aside className="hidden border-r border-[var(--border-subtle)] bg-[var(--ink)] p-12 text-[var(--on-ink)] lg:flex lg:flex-col lg:justify-between">
        <div>
          <Link to="/" className="inline-flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-[6px] bg-[var(--on-ink)] text-[var(--ink)]">
              <BrandMark size={16} />
            </span>
            <span className="font-display text-[15px] font-semibold tracking-[-0.02em]">
              ConvergeDesk
            </span>
          </Link>

          <h2 className="mt-16 max-w-md text-[clamp(1.85rem,3vw,2.45rem)] font-bold leading-[1.12] tracking-[-0.03em]">
            One room for specs, diagrams, tasks, and code.
          </h2>
          <p className="mt-4 max-w-sm text-[14px] leading-[1.65] opacity-70">
            Keep every decision next to the work it informs—from initial whiteboard sketch to final
            implementation.
          </p>
        </div>

        <div className="mt-10 max-w-md border-t border-white/15 pt-6">
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {MODULES.map(([name, note]) => (
              <li key={name}>
                <span className="block text-[14px] font-semibold">{name}</span>
                <span className="mt-0.5 block text-[13px] leading-snug opacity-65">{note}</span>
              </li>
            ))}
          </ul>
        </div>
      </aside>

      {/* Right form column */}
      <main className="flex min-h-dvh flex-col bg-[var(--surface)]">
        <div className="flex h-16 items-center justify-between px-5 sm:px-8">
          <Link to="/" className="flex items-center gap-2 lg:invisible">
            <span className="flex h-7 w-7 items-center justify-center rounded-[6px] bg-[var(--ink)] text-[var(--on-ink)]">
              <BrandMark size={14} />
            </span>
            <span className="font-display text-[14px] font-semibold">ConvergeDesk</span>
          </Link>
          <button
            onClick={cycleTheme}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[6px] text-[var(--text-muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]"
            aria-label="Toggle theme"
          >
            {isDark ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          </button>
        </div>

        <div className="flex flex-1 items-center justify-center px-5 pb-12 sm:px-8">
          <div className="w-full max-w-[390px]">
            {eyebrow && (
              <p className="text-[13px] font-medium text-[var(--accent)]">
                {eyebrow}
              </p>
            )}
            <h1 className="mt-1.5 text-[24px] font-bold leading-[1.2] tracking-[-0.025em] text-[var(--text-primary)]">
              {title}
            </h1>
            {description && (
              <p className="mt-2 text-[14px] leading-[1.6] text-[var(--text-secondary)]">
                {description}
              </p>
            )}

            <div className="mt-7 border-t border-[var(--border-subtle)] pt-6">{children}</div>
            {footer && <div className="mt-6">{footer}</div>}
          </div>
        </div>
      </main>
    </div>
  );
};
