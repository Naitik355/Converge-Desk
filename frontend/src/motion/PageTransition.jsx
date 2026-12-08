import React from 'react';
import { motion } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import { pageVariants, fade } from './tokens';

/**
 * Wrap a route element to give it a soft entrance on navigation.
 * `fadeOnly` is for heavy canvases (IDE, whiteboard, video) where a
 * transform on the wrapper could interfere with measuring libraries.
 */
export const PageTransition = ({ children, fadeOnly = false, className = '' }) => {
  const { pathname } = useLocation();
  return (
    <motion.div
      key={pathname}
      className={className}
      variants={fadeOnly ? { initial: fade.hidden, animate: fade.show } : pageVariants}
      initial="initial"
      animate="animate"
      style={{ minHeight: '100%' }}
    >
      {children}
    </motion.div>
  );
};
