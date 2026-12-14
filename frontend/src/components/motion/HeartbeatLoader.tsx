'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useEffect, useState } from 'react';
import PulseTrace from './PulseTrace';

const HEART = 'M12 20.5s-7.5-4.6-9-9.6C2 7.6 4 4.5 7.3 4.5c2 0 3.6 1.1 4.7 2.8 1.1-1.7 2.7-2.8 4.7-2.8 3.3 0 5.3 3.1 4.3 6.4-1.5 5-9 9.6-9 9.6z';

/**
 * A beating heart inside expanding rings, with an ECG trace underneath.
 * `messages` rotate while waiting and are announced to screen readers.
 */
export default function HeartbeatLoader({
  messages = ['Loading…'],
  size = 'md',
}: {
  messages?: string[];
  size?: 'md' | 'lg';
}) {
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);
  const box = size === 'lg' ? 'h-32 w-32' : 'h-24 w-24';
  const core = size === 'lg' ? 'h-20 w-20' : 'h-14 w-14';

  useEffect(() => {
    if (messages.length < 2) return;
    const timer = setInterval(() => setIndex((i) => Math.min(i + 1, messages.length - 1)), 900);
    return () => clearInterval(timer);
  }, [messages.length]);

  return (
    <div role="status" className="flex flex-col items-center">
      <div className={`relative flex items-center justify-center ${box}`}>
        {!reduce &&
          [0, 0.55].map((delay) => (
            <motion.span
              key={delay}
              aria-hidden
              className="absolute inset-0 rounded-full border-2 border-brand-400"
              initial={{ opacity: 0, transform: 'scale(0.6)' }}
              animate={{ opacity: [0.55, 0], transform: ['scale(0.6)', 'scale(1.15)'] }}
              transition={{ duration: 1.1, delay, ease: 'easeOut', repeat: Infinity }}
            />
          ))}
        {/* Two quick beats and a rest: the "lub-dub" of a resting heart. */}
        <motion.span
          aria-hidden
          className={`flex items-center justify-center rounded-full bg-brand-500 text-white shadow-[0_14px_30px_-10px_rgba(43,127,92,0.6)] ${core}`}
          animate={reduce ? undefined : { transform: ['scale(1)', 'scale(1.12)', 'scale(1)', 'scale(1.08)', 'scale(1)', 'scale(1)'] }}
          transition={{ duration: 1.1, times: [0, 0.12, 0.24, 0.36, 0.5, 1], ease: 'easeInOut', repeat: Infinity }}
        >
          <svg viewBox="0 0 24 24" fill="currentColor" className="h-1/2 w-1/2">
            <path d={HEART} />
          </svg>
        </motion.span>
      </div>
      <PulseTrace className={`mt-4 text-brand-500 ${size === 'lg' ? 'h-10 w-48' : 'h-8 w-36'}`} />
      <div className="relative mt-3 h-5 w-64 text-center">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.p
            key={messages[index]}
            className="absolute inset-x-0 text-sm font-medium text-ink-secondary"
            initial={{ opacity: 0, transform: 'translateY(8px)' }}
            animate={{ opacity: 1, transform: 'translateY(0px)' }}
            exit={{ opacity: 0, transform: 'translateY(-8px)' }}
            transition={{ duration: 0.2 }}
          >
            {messages[index]}
          </motion.p>
        </AnimatePresence>
      </div>
    </div>
  );
}
