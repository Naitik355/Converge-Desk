import React from 'react';
import { Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';

/**
 * Button
 *  variant: primary | brand | accent | dark | secondary | soft | outline | ghost | danger | success | link
 *  size:    xs | sm | md | lg | xl
 *  shape:   default | pill
 *  font:    sans (Geist) | serif (Fraunces) | mono (Geist Mono, uppercase)
 */
const SIZES = {
  xs: 'text-[11.5px] h-8 px-3 gap-1.5',
  sm: 'text-[13px] h-10 px-4 gap-2',
  md: 'text-[14px] h-11 px-5 gap-2',
  lg: 'text-[15px] h-[52px] px-7 gap-2.5',
  xl: 'text-[16px] h-[60px] px-9 gap-3',
};

const FONTS = {
  sans: 'font-display font-semibold tracking-[-0.01em]',
  serif: 'font-serif-display font-semibold tracking-[-0.01em] text-[1.06em]',
  mono: 'font-mono font-medium uppercase tracking-[0.08em] text-[0.82em]',
};

const VARIANTS = {
  primary:
    'bg-[var(--ink)] text-[var(--on-ink)] hover:bg-[var(--ink-hover)] shadow-[var(--shadow-sm)]',
  brand:
    'bg-[var(--accent)] text-[var(--accent-contrast)] hover:bg-[var(--accent-strong)] shadow-[var(--shadow-sm)]',
  accent:
    'bg-[var(--gold)] text-[#fffaf0] hover:brightness-[0.93] shadow-[var(--shadow-sm)]',
  dark:
    'bg-[var(--text-primary)] text-[var(--canvas)] hover:opacity-90 shadow-[var(--shadow-sm)]',
  secondary:
    'bg-[var(--surface)] text-[var(--text-primary)] border border-[var(--border-strong)] hover:bg-[var(--surface-raised)] shadow-[var(--shadow-xs)]',
  soft:
    'bg-[var(--accent-soft)] text-[var(--accent)] hover:bg-[color-mix(in_srgb,var(--accent)_18%,transparent)]',
  outline:
    'bg-transparent text-[var(--text-primary)] border border-[var(--border-strong)] hover:bg-[var(--surface-hover)] hover:border-[var(--text-muted)]',
  ghost:
    'bg-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-hover)]',
  danger: 'bg-[var(--error)] text-white hover:opacity-90 shadow-[var(--shadow-xs)]',
  success: 'bg-[var(--success)] text-white hover:opacity-90 shadow-[var(--shadow-xs)]',
  link: 'bg-transparent text-[var(--accent)] px-0 h-auto rounded-none underline-offset-4 hover:underline',
};

const ROLL = { duration: 0.4, ease: [0.22, 1, 0.36, 1] };

export const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  shape = 'default',
  font = 'sans',
  isLoading = false,
  leftIcon,
  rightIcon,
  disabled,
  className = '',
  ...props
}) => {
  const base =
    'inline-flex items-center justify-center whitespace-nowrap select-none cursor-pointer ' +
    'transition-[background-color,color,border-color,box-shadow,opacity,filter] duration-150 ' +
    'focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 ' +
    'focus-visible:ring-offset-[var(--canvas)] disabled:opacity-45 disabled:pointer-events-none';
  const radius = shape === 'pill' ? 'rounded-full' : 'rounded-[var(--radius-control)]';

  const interactive = !(disabled || isLoading);
  const rollable = typeof children === 'string' && variant !== 'link';

  return (
    <motion.button
      initial="rest"
      animate="rest"
      whileHover={interactive ? 'hover' : undefined}
      whileTap={interactive ? 'tap' : undefined}
      variants={{
        rest: { y: 0, scale: 1 },
        hover: { y: -2 },
        tap: { y: 0, scale: 0.97 },
      }}
      transition={{ type: 'spring', stiffness: 520, damping: 32 }}
      className={`${base} ${radius} ${SIZES[size] || SIZES.md} ${FONTS[font] || FONTS.sans} ${VARIANTS[variant] || ''} ${className}`}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
      ) : (
        leftIcon && <span className="flex shrink-0 items-center">{leftIcon}</span>
      )}
      {rollable ? (
        <span className="relative inline-flex overflow-hidden" style={{ height: '1.3em', lineHeight: '1.3em' }}>
          <motion.span className="block" variants={{ rest: { y: '0%' }, hover: { y: '-100%' } }} transition={ROLL}>
            {children}
          </motion.span>
          <motion.span
            aria-hidden="true"
            className="absolute inset-0 block"
            variants={{ rest: { y: '100%' }, hover: { y: '0%' } }}
            transition={ROLL}
          >
            {children}
          </motion.span>
        </span>
      ) : (
        <span>{children}</span>
      )}
      {!isLoading && rightIcon && (
        <motion.span
          className="flex shrink-0 items-center"
          variants={{ rest: { x: 0 }, hover: { x: 4 } }}
          transition={{ type: 'spring', stiffness: 400, damping: 22 }}
        >
          {rightIcon}
        </motion.span>
      )}
    </motion.button>
  );
};
