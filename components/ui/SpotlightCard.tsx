'use client';

import { motion, useMotionTemplate, useMotionValue, type HTMLMotionProps } from 'framer-motion';

/** Tarjeta con halo de luz que sigue al cursor. */
export default function SpotlightCard({
  children,
  className = '',
  ...rest
}: HTMLMotionProps<'div'>) {
  const x = useMotionValue(-300);
  const y = useMotionValue(-300);
  const bg = useMotionTemplate`radial-gradient(260px circle at ${x}px ${y}px, rgba(255,107,157,0.22), transparent 70%)`;

  return (
    <motion.div
      {...rest}
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        x.set(e.clientX - r.left);
        y.set(e.clientY - r.top);
      }}
      onMouseLeave={() => {
        x.set(-300);
        y.set(-300);
      }}
      className={`stumble-card no-lift relative overflow-hidden ${className}`}
    >
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-10 rounded-[inherit]"
        style={{ background: bg }}
      />
      {children as React.ReactNode}
    </motion.div>
  );
}
