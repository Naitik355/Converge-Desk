import React from 'react';
import { Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';

/**
 * Button
 *  variant: primary | brand | accent | dark | secondary | soft | outline | ghost | danger | success | link
 *  size:    xs | sm | md | lg | xl
 *  shape:   default | pill
 *
 * Motion: a spring press (scale on tap), a 1px lift on hover, a light sweep
 * across filled buttons, and an icon that nudges toward the action.
 */
const SIZES = {
  xs: 'text-[13px] h-8 px-3 gap-1.5',
  sm: 'text-[14px] h-10 px-4 gap-2',
  md: 'text-[15px] h-11 px-5 gap-2',
  lg: 'text-[16px] h-12 px-6 gap-2.5',
  xl: 'text-[17px] h-14 px-8 gap-3',
};

const FONTS = {
  sans: 'font-sans font-semibold tracking-[-0.01em]',
  serif: 'font-display font-semibold tracking-[-0.02em]',
  mono: 'font-mono font-medium',
};

const FILLED = 'cd-sheen shadow-[var(--shadow-sm)]';

const VARIANTS = {
  primary: `${FILLED} bg-[var(--accent)] text-[var(--accent-contrast)] hover:bg-[var(--accent-strong)]`,
  brand: `${FILLED} bg-[var(--accent)] text-[var(--accent-contrast)] hover:bg-[var(--accent-strong)]`,
  accent: `${FILLED} bg-[var(--gold)] text-[#2a1600] hover:brightness-[0.95]`,
  dark: `${FILLED} bg-[var(--text-primary)] text-[var(--canvas)] hover:opacity-90`,
  secondary:
    'bg-[var(--surface)] text-[var(--text-primary)] border border-[var(--border-strong)] hover:bg-[var(--surface-raised)] hover:border-[var(--text-muted)] shadow-[var(--shadow-xs)]',
  soft: 'bg-[var(--accent-soft)] text-[var(--accent)] hover:bg-[color-mix(in_srgb,var(--accent)_20%,transparent)]',
  outline:
    'bg-transparent text-[var(--text-primary)] border border-[var(--border-strong)] hover:bg-[var(--surface-hover)] hover:border-[var(--text-muted)]',
  ghost:
    'bg-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-hover)]',
  danger: `${FILLED} bg-[var(--error)] text-white hover:brightness-95`,
  success: `${FILLED} bg-[var(--success)] text-white hover:brightness-95`,
  link: 'bg-transparent text-[var(--accent)] px-0 h-auto rounded-none underline-offset-4 hover:underline',
};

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
    'relative inline-flex items-center justify-center whitespace-nowrap select-none cursor-pointer overflow-hidden ' +
    'transition-[background-color,color,border-color,box-shadow,opacity,filter] duration-200 ' +
    'focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 ' +
    'focus-visible:ring-offset-[var(--canvas)] disabled:opacity-45 disabled:pointer-events-none';
  const radius = shape === 'pill' ? 'rounded-full' : 'rounded-[var(--radius-control)]';
  const interactive = !(disabled || isLoading) && variant !== 'link';

  return (
    <motion.button
      initial="rest"
      animate="rest"
      whileHover={interactive ? 'hover' : undefined}
      whileTap={interactive ? 'tap' : undefined}
      variants={{
        rest: { y: 0, scale: 1 },
        hover: { y: -1 },
        tap: { y: 0, scale: 0.965 },
      }}
      transition={{ type: 'spring', stiffness: 560, damping: 30 }}
      className={`${base} ${radius} ${SIZES[size] || SIZES.md} ${FONTS[font] || FONTS.sans} ${VARIANTS[variant] || ''} ${className}`}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
      ) : (
        leftIcon && (
          <motion.span
            className="flex shrink-0 items-center"
            variants={{ rest: { scale: 1 }, hover: { scale: 1.12 } }}
            transition={{ type: 'spring', stiffness: 420, damping: 22 }}
          >
            {leftIcon}
          </motion.span>
        )
      )}
      <span className="relative">{children}</span>
      {!isLoading && rightIcon && (
        <motion.span
          className="flex shrink-0 items-center"
          variants={{ rest: { x: 0 }, hover: { x: 3 } }}
          transition={{ type: 'spring', stiffness: 420, damping: 22 }}
        >
          {rightIcon}
        </motion.span>
      )}
    </motion.button>
  );
};
