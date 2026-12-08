import { useLayoutEffect } from 'react';

/**
 * The design-kit stylesheets in index.html are written for the marketing page:
 * their unlayered element rules (h1..h4, .group, .grid, ...) override Tailwind
 * utilities and shrink app controls. App layouts mount this hook to switch the
 * kit off before the first paint, and switch it back on when they unmount so the
 * landing page keeps its styling.
 */
const SELECTOR = 'link[data-design-kit]';

export function setDesignKitEnabled(enabled) {
  for (const link of document.querySelectorAll(SELECTOR)) {
    link.media = enabled ? 'all' : 'not all';
  }
}

export function useDesignKitSuppressed() {
  useLayoutEffect(() => {
    setDesignKitEnabled(false);
    return () => setDesignKitEnabled(true);
  }, []);
}
