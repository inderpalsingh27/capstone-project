'use client';

import { useEffect, useId, useRef } from 'react';
import { animate } from 'animejs';
import { useCountUp } from '@/lib/useCountUp';

export default function WellbeingRing({
  value,
  size = 112,
  strokeWidth = 11,
  tone = 'light',
}: {
  value: number;
  size?: number;
  strokeWidth?: number;
  tone?: 'light' | 'dark';
}) {
  const circleRef = useRef<SVGCircleElement>(null);
  const gradientId = useId();
  const r = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * r;
  const clamped = Math.max(0, Math.min(100, value));
  const offset = circumference * (1 - clamped / 100);
  const shown = useCountUp(clamped, 1100);

  useEffect(() => {
    const el = circleRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      el.style.strokeDashoffset = `${offset}`;
      return;
    }
    el.style.strokeDashoffset = `${circumference}`;
    animate(el, {
      strokeDashoffset: [circumference, offset],
      duration: 1100,
      delay: 150,
      ease: 'outExpo',
    });
  }, [offset, circumference]);

  const track = tone === 'dark' ? 'rgba(255,255,255,0.12)' : '#EEF3F0';
  const from = tone === 'dark' ? '#9CE0C0' : '#6FC6A0';
  const to = tone === 'dark' ? '#D7F5E6' : '#246B4E';

  return (
    <div className="relative flex-none" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={from} />
            <stop offset="100%" stopColor={to} />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} stroke={track} strokeWidth={strokeWidth} fill="none" />
        <circle
          ref={circleRef}
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={`url(#${gradientId})`}
          strokeWidth={strokeWidth}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circumference}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={`text-xl font-semibold ${tone === 'dark' ? 'text-white' : 'text-ink'}`}>{shown}</span>
        <span className={`text-[9px] uppercase tracking-wide ${tone === 'dark' ? 'text-white/50' : 'text-ink-faint'}`}>
          score
        </span>
      </div>
    </div>
  );
}
