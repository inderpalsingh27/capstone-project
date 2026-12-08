'use client';

import { useEffect, useRef } from 'react';
import { animate } from 'animejs';

export default function AnimatedBars({
  values,
  labels,
  className,
  barClassName,
  wrapperClassName = 'flex h-full flex-1 flex-col items-center justify-end gap-1.5',
}: {
  values: number[];
  labels?: string[];
  className?: string;
  barClassName: string;
  wrapperClassName?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const bars = Array.from(el.querySelectorAll<HTMLElement>('[data-bar]'));

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      bars.forEach((bar, i) => {
        bar.style.height = `${values[i]}%`;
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
            height: ['0%', `${values[i]}%`],
            duration: 800,
            delay: i * 70,
            ease: 'outQuad',
          });
        });
        observer.unobserve(el);
      },
      { threshold: 0.3 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [values]);

  return (
    <div ref={containerRef} className={className}>
      {values.map((_, i) => (
        <div key={i} className={wrapperClassName}>
          <div data-bar className={barClassName} />
          {labels && <span className="text-[10px] text-[#A1A1A6]">{labels[i]}</span>}
        </div>
      ))}
    </div>
  );
}
