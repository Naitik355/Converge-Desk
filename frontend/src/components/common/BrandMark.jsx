import React from 'react';

/**
 * ConvergeDesk mark: an open ring (the shared room) with four module-coloured
 * nodes converging toward its centre. Mirrors /favicon.svg.
 */
export const BrandMark = ({ size = 36, className = '', tile = true }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    role="img"
    aria-label="ConvergeDesk"
    className={className}
  >
    {tile && <rect width="64" height="64" rx="16" fill="var(--ink)" />}
    <path
      d="M42.5 21.5A14.5 14.5 0 1 0 42.5 42.5"
      stroke={tile ? 'var(--on-ink)' : 'currentColor'}
      strokeWidth="6"
      strokeLinecap="round"
    />
    <circle cx="44" cy="22" r="3.6" fill="var(--m-project)" />
    <circle cx="48.5" cy="32" r="3.6" fill="var(--m-task)" />
    <circle cx="44" cy="42" r="3.6" fill="var(--m-code)" />
    <circle cx="32" cy="32" r="4.4" fill="var(--m-board)" />
  </svg>
);

export const BrandWord = ({ size = 'md', className = '' }) => (
  <span
    className={`font-sans font-bold tracking-[-0.03em] text-[var(--text-primary)] ${
      size === 'lg' ? 'text-[24px]' : size === 'sm' ? 'text-[17px]' : 'text-[20px]'
    } ${className}`}
  >
    Converge<span className="text-[var(--accent)]">Desk</span>
  </span>
);
