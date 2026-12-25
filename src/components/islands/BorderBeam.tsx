import { motion, useReducedMotion } from 'motion/react';

export default function BorderBeam() {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return (
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-amber-400/70 to-transparent"
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]"
    >
      <motion.span
        className="absolute inset-x-[-40%] top-0 h-[2px] bg-gradient-to-r from-transparent via-amber-400 to-cyan-400"
        initial={{ x: '-55%', opacity: 0.75 }}
        animate={{ x: '55%', opacity: [0.65, 1, 0.65] }}
        transition={{
          duration: 4.5,
          repeat: Infinity,
          repeatType: 'reverse',
          ease: 'easeInOut',
        }}
      />
      <motion.span
        className="absolute inset-y-[-40%] right-0 w-[1.5px] bg-gradient-to-b from-transparent via-cyan-400/70 to-transparent"
        initial={{ y: '-40%', opacity: 0.35 }}
        animate={{ y: '40%', opacity: [0.25, 0.7, 0.25] }}
        transition={{
          duration: 5.5,
          repeat: Infinity,
          repeatType: 'reverse',
          ease: 'easeInOut',
        }}
      />
    </span>
  );
}
