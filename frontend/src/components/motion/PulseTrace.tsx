'use client';

import { motion, useReducedMotion } from 'framer-motion';

// The logo's heartbeat, extended across the width. Every loader in the app is built from it.
const BEAT = 'M0 20H22L27 20L31 12L37 31L44 4L50 26L54 20H66Q70 14 74 20H100';

/** An ECG sweep: a faint trace with a bright segment travelling along it. */
export default function PulseTrace({
  className = 'h-8 w-28',
  duration = 1.5,
  strokeWidth = 2.4,
}: {
  className?: string;
  duration?: number;
  strokeWidth?: number;
}) {
  const reduce = useReducedMotion();
  const line = {
    d: BEAT,
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    vectorEffect: 'non-scaling-stroke' as const,
  };

  return (
    <svg viewBox="0 0 100 36" preserveAspectRatio="none" className={className} aria-hidden>
      <path {...line} opacity={reduce ? 0.9 : 0.18} />
      {!reduce && (
        <motion.path
          d={BEAT}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0.32, pathOffset: -0.32 }}
          animate={{ pathOffset: 1 }}
          transition={{ duration, ease: 'linear', repeat: Infinity }}
        />
      )}
    </svg>
  );
}
