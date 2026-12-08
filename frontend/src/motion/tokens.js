// Shared motion language. One easing curve, two springs, a handful of variants.
// Everything animates transform/opacity only (GPU friendly) and respects
// prefers-reduced-motion via <MotionProvider> (MotionConfig reducedMotion="user").

export const ease = [0.22, 1, 0.36, 1]; // "expo-out": fast start, long soft landing

export const spring = {
  soft: { type: 'spring', stiffness: 260, damping: 28, mass: 0.9 },
  snappy: { type: 'spring', stiffness: 520, damping: 34, mass: 0.7 },
};

export const fadeUp = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease } },
};

export const fade = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 0.35, ease } },
};

export const scaleIn = {
  hidden: { opacity: 0, scale: 0.96, y: 10 },
  show: { opacity: 1, scale: 1, y: 0, transition: { duration: 0.5, ease } },
};

export const stagger = (delayChildren = 0.05, staggerChildren = 0.08) => ({
  hidden: {},
  show: { transition: { delayChildren, staggerChildren } },
});

export const pageVariants = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.42, ease } },
};
