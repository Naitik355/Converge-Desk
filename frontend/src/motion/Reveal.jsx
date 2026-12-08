import React from 'react';
import { motion } from 'framer-motion';
import { fadeUp, stagger } from './tokens';

/** Fades/rises its children into view once when scrolled to. */
export const Reveal = ({ children, className = '', delay = 0, as = 'div', variants = fadeUp, ...rest }) => {
  const Tag = motion[as] || motion.div;
  return (
    <Tag
      className={className}
      variants={variants}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '-80px' }}
      transition={{ delay }}
      {...rest}
    >
      {children}
    </Tag>
  );
};

/** Container that staggers <StaggerItem> children as it enters the viewport. */
export const Stagger = ({ children, className = '', delay = 0.05, gap = 0.08, ...rest }) => (
  <motion.div
    className={className}
    variants={stagger(delay, gap)}
    initial="hidden"
    whileInView="show"
    viewport={{ once: true, margin: '-60px' }}
    {...rest}
  >
    {children}
  </motion.div>
);

export const StaggerItem = ({ children, className = '', variants = fadeUp, ...rest }) => (
  <motion.div className={className} variants={variants} {...rest}>
    {children}
  </motion.div>
);
