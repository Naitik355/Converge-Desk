import React from 'react';

export const Card = ({
  children,
  hoverable = false,
  className = '',
  as: Tag = 'div',
  ...props
}) => {
  return (
    <Tag
      className={`bg-[var(--surface)] border border-[var(--border-subtle)] rounded-[var(--radius-card)] text-[var(--text-primary)] transition-colors duration-150 ${
        hoverable
          ? 'hover:border-[var(--border-strong)] hover:bg-[var(--surface-raised)] cursor-pointer'
          : ''
      } ${className}`}
      {...props}
    >
      {children}
    </Tag>
  );
};

/** Panel: hairline content region with a clean header strip. */
export const Panel = ({
  title,
  eyebrow,
  description,
  actions,
  children,
  bodyClassName = 'p-5',
  className = '',
  flush = false,
}) => (
  <section
    className={`bg-[var(--surface)] border border-[var(--border-subtle)] rounded-[var(--radius-card)] ${
      flush ? 'overflow-hidden' : ''
    } ${className}`}
  >
    {(title || eyebrow || actions) && (
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border-subtle)] px-5 py-3.5">
        <div className="min-w-0">
          {eyebrow && (
            <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--text-muted)]">
              {eyebrow}
            </p>
          )}
          {title && (
            <h3 className="mt-0.5 font-display text-[14.5px] font-semibold tracking-[-0.015em] text-[var(--text-primary)]">
              {title}
            </h3>
          )}
          {description && (
            <p className="mt-0.5 text-[13px] text-[var(--text-muted)]">{description}</p>
          )}
        </div>
        {actions && (
          <div className="flex min-w-0 flex-wrap items-center justify-end gap-2">{actions}</div>
        )}
      </header>
    )}
    <div className={bodyClassName}>{children}</div>
  </section>
);
