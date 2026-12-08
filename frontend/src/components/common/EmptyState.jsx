import React from 'react';
import { motion } from 'framer-motion';
import { Button } from './Button';

export const EmptyState = ({
  icon,
  title,
  description,
  action,
  actionLabel,
  onAction,
  actionIcon,
  compact = false,
  module,
}) => {
  const renderIcon = (node, cls) => {
    if (!node) return undefined;
    if (React.isValidElement(node)) return node;
    if (typeof node === 'function' || (typeof node === 'object' && node !== null)) {
      const C = node;
      return <C className={cls} />;
    }
    return undefined;
  };

  return (
    <motion.div
      data-module={module}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className={`flex flex-col items-center justify-center rounded-[var(--radius-card)] border border-dashed border-[var(--border-strong)] bg-[var(--surface-inset)]/60 text-center ${
        compact ? 'p-8' : 'p-12 sm:p-16'
      }`}
    >
      <motion.div
        animate={{ y: [0, -4, 0] }}
        transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
        className="mb-5 flex h-14 w-14 items-center justify-center rounded-[16px] border border-[var(--border-subtle)] bg-[var(--surface)] text-[var(--mod-ink,var(--accent))] shadow-[var(--shadow-sm)]"
      >
        {renderIcon(icon, 'h-6 w-6')}
      </motion.div>
      <h3 className="font-display text-[19px] font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
        {title}
      </h3>
      {description && (
        <p className="mb-6 mt-2 max-w-sm text-[15px] leading-relaxed text-[var(--text-muted)]">
          {description}
        </p>
      )}
      {action ? (
        action
      ) : actionLabel && onAction ? (
        <Button size="sm" variant="primary" onClick={onAction} leftIcon={renderIcon(actionIcon, 'h-4 w-4')}>
          {actionLabel}
        </Button>
      ) : null}
    </motion.div>
  );
};
