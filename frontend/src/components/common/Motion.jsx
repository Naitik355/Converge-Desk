import React, { useEffect, useRef, useState } from 'react';

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/**
 * Reveal — fades and lifts its content into view once it enters the viewport.
 * direction: 'up' | 'down' | 'left' | 'right' | 'zoom' | 'none'
 */
export const Reveal = ({
  as: Tag = 'div',
  children,
  className = '',
  delay = 0,
  direction = 'up',
  threshold = 0.15,
  style,
  ...rest
}) => {
  const ref = useRef(null);
  const reduceMotion =
    typeof window !== 'undefined' &&
    (prefersReducedMotion() || typeof IntersectionObserver === 'undefined');
  const [isVisible, setIsVisible] = useState(reduceMotion);

  useEffect(() => {
    if (isVisible) return undefined;
    const node = ref.current;
    if (!node) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(true);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold, rootMargin: '0px 0px -6% 0px' }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [threshold, isVisible]);

  return (
    <Tag
      ref={ref}
      data-reveal={direction}
      className={`sx-reveal ${isVisible ? 'is-revealed' : ''} ${className}`}
      style={{ '--sx-delay': `${delay}ms`, ...style }}
      {...rest}
    >
      {children}
    </Tag>
  );
};

/**
 * CountUp — animates a number from 0 to its value when mounted.
 * Non-numeric values are rendered untouched.
 */
export const CountUp = ({ value, duration = 900, prefix = '', suffix = '', className = '' }) => {
  const target = typeof value === 'number' ? value : Number.parseFloat(value);
  const isNumeric = Number.isFinite(target);
  const [display, setDisplay] = useState(prefersReducedMotion() && isNumeric ? target : 0);
  const frameRef = useRef(null);

  useEffect(() => {
    if (!isNumeric || prefersReducedMotion()) return undefined;

    const start = performance.now();
    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(target * eased));
      if (progress < 1) frameRef.current = requestAnimationFrame(tick);
    };

    frameRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameRef.current);
  }, [target, duration, isNumeric, value]);

  return (
    <span className={className}>
      {prefix}
      {isNumeric ? display : value}
      {suffix}
    </span>
  );
};

/** A 2px reading-progress bar pinned to the top of the marketing page. */
export const ScrollProgress = () => {
  const barRef = useRef(null);

  useEffect(() => {
    const update = () => {
      const scrollTop = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const progress = max > 0 ? Math.min(scrollTop / max, 1) : 0;
      if (barRef.current) barRef.current.style.transform = `scaleX(${progress})`;
    };

    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  return <div ref={barRef} className="scroll-progress-bar" style={{ transform: 'scaleX(0)' }} aria-hidden="true" />;
};
