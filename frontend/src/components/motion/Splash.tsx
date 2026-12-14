'use client';

import { motion } from 'framer-motion';
import BrandBackdrop from '@/components/app/BrandBackdrop';
import HeartbeatLoader from './HeartbeatLoader';
import { EASE_OUT } from './tokens';

export default function Splash() {
  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#F9F9F9]"
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3, ease: EASE_OUT }}
    >
      <BrandBackdrop />
      <div className="relative flex flex-col items-center">
        <HeartbeatLoader size="lg" messages={['Getting things ready…']} />
        <p className="mt-6 font-display text-lg font-semibold text-ink">Welfare Monitor</p>
      </div>
    </motion.div>
  );
}
