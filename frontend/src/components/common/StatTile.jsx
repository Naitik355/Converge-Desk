import React from 'react';
import { CountUp } from './Motion';

export const StatTile = ({ label, value, hint, icon: Icon, accent = 'default', suffix = '' }) => {
  const accentStyles = {
    default: 'text-[var(--text-primary)]',
    accent: 'text-[var(--accent)]',
    success: 'text-[var(--success)]',
    warning: 'text-[var(--warning)]',
    info: 'text-[var(--info)]',
    error: 'text-[var(--error)]',
  }[accent];

  return (
    <div className="rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--surface)] p-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[13px] font-medium text-[var(--text-secondary)]">{label}</p>
        {Icon && (
          <Icon className="h-4 w-4 shrink-0 text-[var(--text-muted)]" strokeWidth={1.65} />
        )}
      </div>
      <p className={`mt-3 font-mono text-[28px] font-medium leading-none tracking-[-0.03em] tabular-nums ${accentStyles}`}>
        {typeof value === 'number' ? <CountUp value={value} suffix={suffix} /> : value}
      </p>
      {hint && <p className="mt-2 text-[12px] text-[var(--text-muted)]">{hint}</p>}
    </div>
  );
};
