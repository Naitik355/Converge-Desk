import React, { useEffect } from 'react';
import { X } from 'lucide-react';

export const Modal = ({
  isOpen,
  onClose,
  title,
  description,
  eyebrow,
  children,
  footer,
  maxWidth = 'md',
}) => {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const maxWidthStyles = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl',
    '2xl': 'max-w-2xl',
    '4xl': 'max-w-4xl',
  }[maxWidth];

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div
        className="animate-in fade-in fixed inset-0 bg-[#1b140c]/60 backdrop-blur-[3px] duration-150"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="flex min-h-full items-end justify-center p-0 sm:items-center sm:p-6">
        <div
          className={`animate-in fade-in slide-in-from-bottom-2 relative flex w-full max-h-[calc(100dvh-2rem)] transform flex-col overflow-hidden border border-[var(--border-subtle)] bg-[var(--surface)] text-left shadow-[var(--shadow-menu)] duration-200 sm:my-8 sm:zoom-in-95 ${maxWidthStyles} rounded-t-[var(--radius-panel)] sm:rounded-[var(--radius-panel)]`}
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-title"
        >
          <span className="absolute inset-x-0 top-0 h-[2px] bg-[var(--accent)]" aria-hidden="true" />
          <div className="flex shrink-0 items-start justify-between gap-4 border-b border-[var(--border-subtle)] px-6 pb-4 pt-5">
            <div className="min-w-0">
              {eyebrow && <p className="sx-eyebrow mb-1.5">{eyebrow}</p>}
              <h3
                id="modal-title"
                className="font-display text-[19px] font-semibold tracking-[-0.025em] text-[var(--text-primary)]"
              >
                {title}
              </h3>
              {description && (
                <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--text-muted)]">
                  {description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="-mr-1 -mt-1 shrink-0 rounded-[var(--radius-control)] p-1.5 text-[var(--text-muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]"
              aria-label="Close dialog"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5 text-[var(--text-primary)]">{children}</div>

          {footer && (
            <div className="flex shrink-0 items-center justify-end gap-2 border-t border-[var(--border-subtle)] bg-[var(--surface-raised)] px-6 py-4">
              {footer}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
