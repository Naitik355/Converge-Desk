import React from 'react';
import { motion } from 'framer-motion';

export const Card = ({
  children,
  hoverable = false,
  className = '',
  as: Tag = 'div',
  ...props
}) => {
  const base =
    'bg-[var(--surface)] border border-[var(--border-subtle)] rounded-[var(--radius-card)] text-[var(--text-primary)] shadow-[var(--shadow-sm)]';

  if (!hoverable) {
    return (
      <Tag className={`${base} ${className}`} {...props}>
        {children}
      </Tag>
    );
  }

  const MotionTag = motion[Tag] || motion.div;
  return (
    <MotionTag
      whileHover={{ y: -4, boxShadow: 'var(--shadow-lift)' }}
      whileTap={{ scale: 0.992 }}
      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
      className={`${base} hover:border-[var(--border-strong)] cursor-pointer ${className}`}
      {...props}
    >
      {children}
    </MotionTag>
  );
};

/** Panel: bordered content region with an optional inset header strip. */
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
    className={`bg-[var(--surface)] border border-[var(--border-subtle)] rounded-[var(--radius-card)] shadow-[var(--shadow-sm)] ${
      flush ? 'overflow-hidden' : ''
    } ${className}`}
  >
    {(title || eyebrow || actions) && (
      <header className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-b border-[var(--border-subtle)] bg-transparent rounded-t-[calc(var(--radius-card)-1px)]">
        <div className="min-w-0">
          {eyebrow && <p className="sx-eyebrow mb-1">{eyebrow}</p>}
          {title && (
            <h3 className="font-display text-[13px] font-semibold tracking-[-0.01em] text-[var(--text-primary)]">
              {title}
            </h3>
          )}
          {description && <p className="sx-caption mt-0.5">{description}</p>}
        </div>
        {actions && <div className="flex items-center gap-2 shrink-0">{actions}</div>}
      </header>
    )}
    <div className={bodyClassName}>{children}</div>
  </section>
);
