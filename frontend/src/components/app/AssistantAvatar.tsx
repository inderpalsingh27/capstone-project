'use client';

import { useEffect, useRef } from 'react';
import { animate } from 'animejs';
import { IconSparkle } from '@/components/icons/LineIcons';

export default function AssistantAvatar({
  size = 'h-7 w-7',
  pulse = false,
}: {
  size?: string;
  pulse?: boolean;
}) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!pulse || !el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const anim = animate(el, { scale: [1, 1.08, 1], duration: 2600, loop: true, ease: 'inOutSine' });
    return () => {
      anim.revert();
    };
  }, [pulse]);

  return (
    <span
      ref={ref}
      className={`flex flex-none items-center justify-center rounded-full text-white ${size}`}
      style={{ background: 'radial-gradient(circle at 30% 30%, #6FC6A0, #2B7F5C 72%)' }}
    >
      <IconSparkle className="h-[55%] w-[55%]" />
    </span>
  );
}
