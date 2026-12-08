import React, { useEffect, useRef } from 'react';
import { animate, useInView, useReducedMotion } from 'framer-motion';

/** Counts up to `value` when scrolled into view. Non-numeric values render as-is. */
export const AnimatedNumber = ({ value, duration = 1.1, className = '' }) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const target = typeof value === 'number' ? value : Number(value);
  const numeric = Number.isFinite(target) && String(value).trim() !== '';

  useEffect(() => {
    if (!numeric || !inView || !ref.current) return undefined;
    if (reduce) {
      ref.current.textContent = String(target);
      return undefined;
    }
    const controls = animate(0, target, {
      duration,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => {
        if (ref.current) ref.current.textContent = String(Math.round(v));
      },
    });
    return () => controls.stop();
  }, [numeric, inView, target, duration, reduce]);

  return (
    <span ref={ref} className={className}>
      {numeric ? 0 : value}
    </span>
  );
};
