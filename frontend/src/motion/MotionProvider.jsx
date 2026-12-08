import React from 'react';
import { MotionConfig } from 'framer-motion';
import { spring } from './tokens';

/** Global motion config: reduced-motion users get opacity-only transitions. */
export const MotionProvider = ({ children }) => (
  <MotionConfig reducedMotion="user" transition={spring.soft}>
    {children}
  </MotionConfig>
);
