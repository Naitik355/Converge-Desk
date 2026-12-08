import React from 'react';
import { motion } from 'framer-motion';

/**
 * PageHeader — shared anatomy for every authenticated page.
 * title → description → actions. `eyebrow` renders as a quiet breadcrumb line.
 */
export const PageHeader = ({
  eyebrow,
  title,
  description,
  actions,
  meta,
  className = '',
}) => (
  <motion.header
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
    className={`flex flex-col gap-5 pb-2 sm:flex-row sm:items-end sm:justify-between ${className}`}
  >
    <div className="min-w-0">
      {eyebrow && <p className="sx-eyebrow mb-2">{eyebrow}</p>}
      <h1 className="sx-display-m text-[var(--text-primary)]">{title}</h1>
      {description && (
        <p className="mt-2 max-w-2xl text-[16px] leading-relaxed text-[var(--text-secondary)]">
          {description}
        </p>
      )}
      {meta && <div className="mt-3 flex flex-wrap items-center gap-2">{meta}</div>}
    </div>
    {actions && <div className="flex shrink-0 flex-wrap items-center gap-2.5">{actions}</div>}
  </motion.header>
);
