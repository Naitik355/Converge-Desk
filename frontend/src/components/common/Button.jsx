import React from 'react';
import { Loader2 } from 'lucide-react';

export const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  leftIcon,
  rightIcon,
  disabled,
  className = '',
  ...props
}) => {
  const baseStyles =
    'group relative inline-flex items-center justify-center font-display font-medium tracking-[-0.005em] whitespace-nowrap transition-all duration-150 ' +
    'focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 ' +
    'focus-visible:ring-offset-[var(--canvas)] disabled:opacity-45 disabled:pointer-events-none select-none ' +
    'active:translate-y-[1px] cursor-pointer rounded-[var(--radius-control)]';

  const sizeStyles = {
    xs: 'text-[12px] h-8 px-3 gap-1.5',
    sm: 'text-[13px] h-9 px-3.5 gap-1.5',
    md: 'text-[14px] h-11 px-4 gap-2',
    lg: 'text-[15px] h-12 px-5 gap-2',
  }[size];

  const variantStyles = {
    primary:
      'bg-[var(--ink)] text-[var(--on-ink)] border border-[var(--ink)] hover:bg-[var(--ink-hover)] hover:border-[var(--ink-hover)]',
    accent:
      'bg-[var(--accent)] text-[var(--accent-contrast)] border border-[var(--accent)] hover:bg-[var(--accent-strong)] hover:border-[var(--accent-strong)]',
    secondary:
      'bg-[var(--surface-raised)] text-[var(--text-primary)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-hover)]',
    outline:
      'bg-transparent text-[var(--text-primary)] border border-[var(--border-strong)] hover:bg-[var(--surface-hover)]',
    ghost:
      'bg-transparent text-[var(--text-secondary)] border border-transparent hover:text-[var(--text-primary)] hover:bg-[var(--surface-hover)]',
    danger:
      'bg-[var(--error)] text-white border border-[var(--error)] hover:brightness-[0.94]',
    success:
      'bg-[var(--success)] text-white border border-[var(--success)] hover:brightness-[0.94]',
    link:
      'bg-transparent text-[var(--accent)] hover:text-[var(--accent-strong)] px-0 h-auto rounded-none underline-offset-4 hover:underline border-0',
  }[variant] || '';

  return (
    <button
      className={`${baseStyles} ${sizeStyles} ${variantStyles} ${className}`}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
      ) : (
        leftIcon && <span className="shrink-0 flex items-center">{leftIcon}</span>
      )}
      <span>{children}</span>
      {!isLoading && rightIcon && (
        <span className="shrink-0 flex items-center transition-transform duration-200 group-hover:translate-x-0.5">
          {rightIcon}
        </span>
      )}
    </button>
  );
};
