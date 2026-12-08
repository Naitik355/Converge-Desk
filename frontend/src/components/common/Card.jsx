import React, { useCallback } from 'react';
import { motion } from 'framer-motion';

/** Writes the pointer position into CSS vars so `.fx-spot` can paint a spotlight. */
export const useSpotlight = () =>
  useCallback((e) => {
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - r.left}px`);
    el.style.setProperty('--my', `${e.clientY - r.top}px`);
  }, []);

const MODULE_SPOT = {
  '--spot': 'var(--mod-soft)',
  '--spot-line': 'var(--mod)',
};

/**
 * Card
 *  hoverable: lifts on hover, follows the cursor with a soft spotlight and a
 *             hairline glow, and presses in on click.
 *  module:    project | task | doc | board | code | meet — tints the spotlight.
 */
export const Card = ({
  children,
  hoverable = false,
  module,
  className = '',
  as: Tag = 'div',
  style,
  ...props
}) => {
  const onMove = useSpotlight();
  const base =
    'bg-[var(--surface)] border border-[var(--border-subtle)] rounded-[var(--radius-card)] text-[var(--text-primary)] shadow-[var(--shadow-xs)]';

  if (!hoverable) {
    return (
      <Tag className={`${base} ${className}`} data-module={module} style={style} {...props}>
        {children}
      </Tag>
    );
  }

  const MotionTag = motion[Tag] || motion.div;
  return (
    <MotionTag
      data-module={module}
      onMouseMove={onMove}
      whileHover={{ y: -3 }}
      whileTap={{ scale: 0.988 }}
      transition={{ type: 'spring', stiffness: 420, damping: 30 }}
      style={{ ...(module ? MODULE_SPOT : null), ...style }}
      className={`fx-spot ${base} cursor-pointer transition-[box-shadow,border-color] duration-200 hover:border-[var(--border-strong)] hover:shadow-[var(--shadow-lift)] ${className}`}
      {...props}
    >
      {children}
    </MotionTag>
  );
};

/** Panel: a titled content region. `icon` + `module` give it a coloured identity chip. */
export const Panel = ({
  title,
  eyebrow,
  description,
  actions,
  icon: Icon,
  module,
  children,
  bodyClassName = 'p-5',
  className = '',
  flush = false,
}) => (
  <section
    data-module={module}
    className={`rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--surface)] shadow-[var(--shadow-xs)] ${
      flush ? 'overflow-hidden' : ''
    } ${className}`}
  >
    {(title || eyebrow || actions) && (
      <header className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
        <div className="flex min-w-0 items-center gap-3">
          {Icon && (
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px] bg-[var(--mod-soft)] text-[var(--mod-ink)]">
              <Icon className="h-[18px] w-[18px]" strokeWidth={2} />
            </span>
          )}
          <div className="min-w-0">
            {eyebrow && <p className="sx-eyebrow mb-0.5">{eyebrow}</p>}
            {title && (
              <h3 className="font-display text-[18px] font-semibold leading-tight tracking-[-0.02em] text-[var(--text-primary)]">
                {title}
              </h3>
            )}
            {description && <p className="sx-caption mt-0.5">{description}</p>}
          </div>
        </div>
        {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
      </header>
    )}
    <div className={bodyClassName}>{children}</div>
  </section>
);
