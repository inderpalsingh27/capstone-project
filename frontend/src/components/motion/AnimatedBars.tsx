'use client';

import { useEffect, useRef } from 'react';
import { animate } from 'animejs';

export default function AnimatedBars({
  values,
  labels,
  highlightIndex,
  height = 'h-24',
  className,
}: {
  values: number[];
  labels?: string[];
  highlightIndex?: number;
  height?: string;
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const max = Math.max(...values, 1);
  const peak = highlightIndex ?? values.indexOf(Math.max(...values));

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const bars = Array.from(el.querySelectorAll<HTMLElement>('[data-bar]'));

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      bars.forEach((bar, i) => {
        bar.style.height = `${(values[i] / max) * 100}%`;
      });
      return;
    }

    bars.forEach((bar) => {
      bar.style.height = '0%';
    });

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        bars.forEach((bar, i) => {
          animate(bar, {
            height: ['0%', `${(values[i] / max) * 100}%`],
            duration: 750,
            delay: i * 65,
            ease: 'outQuad',
          });
        });
        observer.unobserve(el);
      },
      { threshold: 0.3 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [values, max]);

  return (
    <div className={className}>
      <div className="flex gap-1 sm:gap-2">
        {values.map((v, i) => (
          <div key={i} className="min-w-0 flex-1 text-center text-[11px] font-semibold text-brand-600">
            {i === peak ? v : ' '}
          </div>
        ))}
      </div>
      <div
        ref={containerRef}
        className={`mt-1 flex ${height} items-end gap-1 sm:gap-2 border-b border-black/[0.06]`}
      >
        {values.map((_, i) => (
          <div key={i} className="flex h-full flex-1 flex-col justify-end">
            <div
              data-bar
              className={`w-full rounded-t-[3px] ${i === peak ? 'bg-brand-500' : 'bg-brand-500/15'}`}
            />
          </div>
        ))}
      </div>
      {labels && (
        <div className="mt-2 flex gap-1 sm:gap-2">
          {labels.map((l, i) => (
            <span key={i} className="min-w-0 flex-1 text-center text-[9px] leading-tight text-ink-faint sm:text-[10px]">
              {l}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
