import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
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
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  const maxWidthStyles = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl',
    '2xl': 'max-w-2xl',
    '4xl': 'max-w-4xl',
  }[maxWidth];

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <motion.div
            className="fixed inset-0 bg-[#080a1c]/55 backdrop-blur-[3px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            aria-hidden="true"
          />

          <div className="flex min-h-full items-end justify-center p-0 sm:items-center sm:p-6">
            <motion.div
              className={`relative w-full overflow-hidden border border-[var(--border-subtle)] bg-[var(--surface)] text-left shadow-[var(--shadow-menu)] sm:my-8 ${maxWidthStyles} rounded-t-[var(--radius-panel)] sm:rounded-[var(--radius-panel)]`}
              role="dialog"
              aria-modal="true"
              aria-labelledby="modal-title"
              initial={{ opacity: 0, y: 28, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.98 }}
              transition={{ type: 'spring', stiffness: 380, damping: 32 }}
            >
              <div className="flex items-start justify-between gap-4 border-b border-[var(--border-subtle)] px-6 pb-4 pt-5">
                <div className="min-w-0">
                  {eyebrow && <p className="sx-eyebrow mb-1.5">{eyebrow}</p>}
                  <h3
                    id="modal-title"
                    className="font-display text-[20px] font-semibold tracking-[-0.025em] text-[var(--text-primary)]"
                  >
                    {title}
                  </h3>
                  {description && (
                    <p className="mt-1 text-[14.5px] leading-relaxed text-[var(--text-muted)]">
                      {description}
                    </p>
                  )}
                </div>
                <motion.button
                  type="button"
                  onClick={onClose}
                  whileHover={{ rotate: 90 }}
                  whileTap={{ scale: 0.9 }}
                  className="-mr-1 -mt-1 shrink-0 cursor-pointer rounded-[var(--radius-control)] p-2 text-[var(--text-muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]"
                  aria-label="Close dialog"
                >
                  <X className="h-[18px] w-[18px]" />
                </motion.button>
              </div>

              <div className="px-6 py-5 text-[var(--text-primary)]">{children}</div>

              {footer && (
                <div className="flex items-center justify-end gap-2 border-t border-[var(--border-subtle)] bg-[var(--surface-raised)] px-6 py-4">
                  {footer}
                </div>
              )}
            </motion.div>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
};
