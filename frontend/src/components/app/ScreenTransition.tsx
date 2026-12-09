'use client';

import { useEffect, useRef } from 'react';
import { animate } from 'animejs';

export default function ScreenTransition({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    animate(el, {
      opacity: [0, 1],
      translateY: [14, 0],
      duration: 420,
      ease: 'outQuad',
    });
  }, []);

  return <div ref={ref}>{children}</div>;
}
