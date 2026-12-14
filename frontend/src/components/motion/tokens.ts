import type { Transition } from 'framer-motion';

// Apple-style springs: described by duration and bounce. UI stays critically damped.
export const SPRING: Transition = { type: 'spring', duration: 0.42, bounce: 0 };
export const SPRING_PLAYFUL: Transition = { type: 'spring', duration: 0.5, bounce: 0.25 };
export const EASE_OUT = [0.23, 1, 0.32, 1] as const;
