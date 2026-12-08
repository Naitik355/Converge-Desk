import React from 'react';

/**
 * PageHeader — consistent header anatomy for authenticated workspace pages.
 */
export const PageHeader = ({
  eyebrow,
  title,
  description,
  actions,
  meta,
  className = '',
}) => (
  <header
    className={`flex flex-col gap-4 border-b border-[var(--border-subtle)] pb-5 sm:flex-row sm:items-end sm:justify-between ${className}`}
  >
    <div className="min-w-0">
      {eyebrow && (
        <p className="mb-1.5 font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--text-muted)]">
          {eyebrow}
        </p>
      )}
      <h1 className="text-[24px] font-semibold tracking-[-0.025em] text-[var(--text-primary)] sm:text-[28px]">
        {title}
      </h1>
      {description && (
        <p className="mt-1.5 max-w-2xl text-[14px] leading-relaxed text-[var(--text-secondary)]">
          {description}
        </p>
      )}
      {meta && <div className="mt-3.5 flex flex-wrap items-center gap-2">{meta}</div>}
    </div>
    {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
  </header>
);
