import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { AnimatedNumber } from '../../motion/AnimatedNumber';

/**
 * Segmented progress ring. Each segment is a task status; hovering a legend
 * row (or a segment) isolates it and the centre label switches to that status.
 *
 * segments: [{ key, label, value, color }]
 */
const R = 52;
const GAP = 1.6; // percent of the circle left empty between segments

export const ProgressRing = ({ segments, centerValue, centerLabel, size = 184 }) => {
  const [active, setActive] = useState(null);
  const total = segments.reduce((sum, s) => sum + s.value, 0);

  let cursor = 0;
  const arcs = segments.map((s) => {
    const share = total ? (s.value / total) * 100 : 0;
    const len = Math.max(share - (share > 0 && segments.filter((x) => x.value > 0).length > 1 ? GAP : 0), 0);
    const arc = { ...s, share, len, start: cursor };
    cursor += share;
    return arc;
  });

  const focus = active ? arcs.find((a) => a.key === active) : null;

  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center sm:gap-8">
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90" role="img" aria-label="Task progress by status">
          <circle cx="60" cy="60" r={R} fill="none" stroke="var(--surface-inset)" strokeWidth="11" />
          {arcs.map((a, i) =>
            a.value > 0 ? (
              <motion.circle
                key={a.key}
                cx="60"
                cy="60"
                r={R}
                fill="none"
                stroke={a.color}
                strokeWidth={active === a.key ? 14 : 11}
                pathLength="100"
                strokeDashoffset={-a.start}
                initial={{ strokeDasharray: '0 100', opacity: 1 }}
                animate={{
                  strokeDasharray: `${a.len} ${100 - a.len}`,
                  opacity: active && active !== a.key ? 0.22 : 1,
                  strokeWidth: active === a.key ? 14 : 11,
                }}
                transition={{
                  strokeDasharray: { duration: 1.1, ease: [0.22, 1, 0.36, 1], delay: 0.2 + i * 0.12 },
                  opacity: { duration: 0.2 },
                  strokeWidth: { type: 'spring', stiffness: 420, damping: 26 },
                }}
                onMouseEnter={() => setActive(a.key)}
                onMouseLeave={() => setActive(null)}
                style={{ cursor: 'pointer' }}
              />
            ) : null
          )}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <motion.div
            key={focus ? focus.key : 'all'}
            initial={{ opacity: 0, y: 6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.22 }}
            className="flex flex-col items-center"
          >
            <span className="font-display text-[40px] font-bold leading-none tracking-[-0.045em] text-[var(--text-primary)] tnum">
              {focus ? focus.value : <AnimatedNumber value={centerValue} />}
              {!focus && typeof centerValue === 'number' ? '%' : ''}
            </span>
            <span className="mt-1.5 max-w-[96px] text-[13.5px] font-medium leading-tight text-[var(--text-muted)]">
              {focus ? focus.label : centerLabel}
            </span>
          </motion.div>
        </div>
      </div>

      <ul className="grid w-full gap-1.5 sm:w-auto sm:min-w-[190px]">
        {segments.map((s) => (
          <li key={s.key}>
            <button
              type="button"
              onMouseEnter={() => setActive(s.key)}
              onMouseLeave={() => setActive(null)}
              onFocus={() => setActive(s.key)}
              onBlur={() => setActive(null)}
              className={`flex w-full cursor-pointer items-center gap-3 rounded-[12px] px-3 py-2 text-left transition-colors ${
                active === s.key ? 'bg-[var(--surface-hover)]' : ''
              }`}
            >
              <span className="h-3 w-3 shrink-0 rounded-[4px]" style={{ background: s.color }} />
              <span className="flex-1 text-[15px] font-medium text-[var(--text-secondary)]">{s.label}</span>
              <span className="font-display text-[17px] font-semibold text-[var(--text-primary)] tnum">{s.value}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};
