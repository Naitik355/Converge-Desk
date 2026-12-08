import React, { useRef } from 'react';
import { motion, useMotionTemplate, useMotionValue, useSpring, useTransform } from 'framer-motion';

/**
 * 3D pointer tilt. Adapted from the Motion Primitives "Tilt" component
 * (21st.dev/@ibelick/components/tilt), ported to JSX.
 */
export function Tilt({ children, className = '', style, rotationFactor = 10, isReverse = false, springOptions }) {
  const ref = useRef(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const xSpring = useSpring(x, springOptions || { stiffness: 220, damping: 20, mass: 0.4 });
  const ySpring = useSpring(y, springOptions || { stiffness: 220, damping: 20, mass: 0.4 });

  const f = rotationFactor;
  const rotateX = useTransform(ySpring, [-0.5, 0.5], isReverse ? [f, -f] : [-f, f]);
  const rotateY = useTransform(xSpring, [-0.5, 0.5], isReverse ? [-f, f] : [f, -f]);
  const transform = useMotionTemplate`perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;

  const onMove = (e) => {
    if (e.pointerType === 'touch' || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    x.set((e.clientX - r.left) / r.width - 0.5);
    y.set((e.clientY - r.top) / r.height - 0.5);
  };
  const onLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      className={className}
      style={{ transformStyle: 'preserve-3d', ...style, transform }}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
    >
      {children}
    </motion.div>
  );
}
