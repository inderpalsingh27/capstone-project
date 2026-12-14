'use client';

import { motion } from 'framer-motion';
import { SPRING } from '@/components/motion/tokens';

export default function ScreenTransition({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, transform: 'translateY(10px)' }}
      animate={{ opacity: 1, transform: 'translateY(0px)' }}
      transition={SPRING}
    >
      {children}
    </motion.div>
  );
}
