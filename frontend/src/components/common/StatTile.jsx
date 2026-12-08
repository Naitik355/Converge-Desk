import React from 'react';
import { motion } from 'framer-motion';
import { AnimatedNumber } from '../../motion/AnimatedNumber';
import { useSpotlight } from './Card';

const ACCENT_TO_MODULE = {
  accent: 'project',
  default: 'project',
  warning: 'task',
  info: 'doc',
  error: 'board',
  success: 'code',
  violet: 'meet',
};

/**
 * StatTile — one number, one hue.
 *  module: project | task | doc | board | code | meet (falls back from `accent`)
 *  footer: optional node rendered under the hint (progress bar, avatar stack, …)
 */
export const StatTile = ({ label, value, hint, icon: Icon, accent = 'default', module, footer }) => {
  const mod = module || ACCENT_TO_MODULE[accent] || 'project';
  const onMove = useSpotlight();
  const numeric = typeof value === 'number';

  return (
    <motion.div
      data-module={mod}
      onMouseMove={onMove}
      whileHover={{ y: -3 }}
      transition={{ type: 'spring', stiffness: 420, damping: 30 }}
      style={{ '--spot': 'var(--mod-soft)', '--spot-line': 'var(--mod)' }}
      className="fx-spot group relative overflow-hidden rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--surface)] p-5 shadow-[var(--shadow-xs)] transition-[box-shadow,border-color] duration-200 hover:border-[var(--border-strong)] hover:shadow-[var(--shadow-lift)]"
    >
      <div className="flex items-center justify-between gap-3">
        <p className="text-[14px] font-medium text-[var(--text-secondary)]">{label}</p>
        {Icon && (
          <motion.span
            whileHover={{ rotate: -8, scale: 1.08 }}
            transition={{ type: 'spring', stiffness: 400, damping: 14 }}
            className="flex h-10 w-10 items-center justify-center rounded-[12px] bg-[var(--mod-soft)] text-[var(--mod-ink)]"
          >
            <Icon className="h-5 w-5" strokeWidth={2} />
          </motion.span>
        )}
      </div>
      <p className="sx-numeral mt-3 text-[var(--text-primary)]">
        {numeric ? <AnimatedNumber value={value} /> : value}
      </p>
      {hint && <p className="mt-1.5 text-[13.5px] text-[var(--text-muted)]">{hint}</p>}
      {footer && <div className="mt-4">{footer}</div>}
    </motion.div>
  );
};
