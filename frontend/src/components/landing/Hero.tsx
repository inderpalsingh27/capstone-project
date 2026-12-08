'use client';

import { useEffect, useRef } from 'react';
import { animate, createScope, stagger, type Scope } from 'animejs';
import RadialCloud from './RadialCloud';
import DashboardMock from './DashboardMock';

export default function Hero() {
  const rootRef = useRef<HTMLDivElement>(null);
  const scopeRef = useRef<Scope>();

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    scopeRef.current = createScope({ root: rootRef }).add(() => {
      animate('.hero-anim', {
        opacity: [0, 1],
        translateY: [20, 0],
        duration: 650,
        delay: stagger(110),
        ease: 'outQuad',
      });
      animate('.hero-mock', {
        opacity: [0, 1],
        translateY: [32, 0],
        duration: 800,
        delay: 450,
        ease: 'outQuad',
      });
    });

    return () => scopeRef.current?.revert();
  }, []);

  return (
    <section id="top" ref={rootRef} className="relative overflow-hidden pb-28 pt-16 sm:pt-20">
      <RadialCloud />
      <div className="mx-auto max-w-4xl px-6 text-center">
        <span className="hero-anim inline-flex items-center gap-2 rounded-full border border-black/10 bg-white px-4 py-1.5 text-xs font-medium text-ink-secondary shadow-sm">
          <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />
          Academic capstone prototype · 2026
        </span>

        <h1 className="hero-anim mx-auto mt-7 max-w-2xl font-display text-[42px] font-semibold leading-[1.08] tracking-[-0.02em] text-ink sm:text-[56px]">
          Early, voluntary support for the people who carry the{' '}
          <span className="italic text-brand-500">load</span>.
        </h1>

        <p className="hero-anim mx-auto mt-6 max-w-xl text-base leading-relaxed text-ink-muted sm:text-lg">
          An AI-assisted wellness platform for uniformed-force environments. Personnel get a
          private channel to reflect on stress, sleep and mood — welfare teams get a
          privacy-conscious view of broader patterns, long before small signals become real
          problems.
        </p>

        <div className="hero-anim mt-9 flex flex-wrap items-center justify-center gap-4">
          <a
            id="get-started"
            href="#features"
            className="rounded-[10px] bg-brand-500 px-6 py-3.5 text-sm font-medium text-white shadow-lg shadow-brand-500/25 transition hover:-translate-y-0.5 hover:bg-brand-600"
          >
            Explore the platform
          </a>
          <a
            href="#how-it-works"
            className="rounded-[10px] border border-black/10 bg-white px-6 py-3.5 text-sm font-medium text-ink transition hover:-translate-y-0.5 hover:border-black/20"
          >
            See how it works
          </a>
        </div>

        <p className="hero-anim mx-auto mt-6 max-w-md text-xs text-ink-faint">
          Scope note: academic prototype using synthetic / self-generated data. Not a clinical
          diagnostic tool or an operational surveillance system.
        </p>
      </div>

      <div className="hero-mock">
        <DashboardMock />
      </div>
    </section>
  );
}
