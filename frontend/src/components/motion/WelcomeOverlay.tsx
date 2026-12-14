'use client';

import { motion } from 'framer-motion';
import { useEffect } from 'react';
import PulseTrace from './PulseTrace';
import { SPRING, SPRING_PLAYFUL } from './tokens';

/** A short confirmation after signing in. Any click or key skips it. */
export default function WelcomeOverlay({ name, onDone }: { name: string; onDone: () => void }) {
  useEffect(() => {
    const timer = setTimeout(onDone, 1300);
    window.addEventListener('keydown', onDone);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', onDone);
    };
  }, [onDone]);

  return (
    <motion.div
      role="status"
      onClick={onDone}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-brand-900 text-white"
      // Grows out from the middle, where the sign-in button was.
      initial={{ clipPath: 'circle(0% at 50% 50%)' }}
      animate={{ clipPath: 'circle(75% at 50% 50%)' }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.45, ease: [0.77, 0, 0.175, 1] }}
    >
      <motion.span
        className="flex h-20 w-20 items-center justify-center rounded-full bg-white text-brand-600"
        initial={{ opacity: 0, transform: 'scale(0.9)' }}
        animate={{ opacity: 1, transform: 'scale(1)' }}
        transition={{ ...SPRING_PLAYFUL, delay: 0.2 }}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" className="h-10 w-10" aria-hidden>
          <motion.path d="M5 12.5l4.5 4.5L19 7.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.35, duration: 0.35 }} />
        </svg>
      </motion.span>
      <motion.p
        className="mt-6 font-display text-2xl font-semibold"
        initial={{ opacity: 0, transform: 'translateY(10px)' }}
        animate={{ opacity: 1, transform: 'translateY(0px)' }}
        transition={{ ...SPRING, delay: 0.3 }}
      >
        Welcome, {name}
      </motion.p>
      <PulseTrace className="mt-4 h-10 w-56 text-brand-400" />
    </motion.div>
  );
}
