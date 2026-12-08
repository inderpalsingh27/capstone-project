'use client';

import { useEffect, useRef, useState } from 'react';
import { animate } from 'animejs';
import Reveal from '@/components/motion/Reveal';
import AnimatedBars from '@/components/motion/AnimatedBars';

const steps = [
  {
    step: '01',
    title: 'Reflect',
    desc: 'Personnel complete a short, voluntary wellness assessment in the web app.',
    mock: (
      <div className="space-y-3">
        <p className="text-xs font-semibold text-ink-secondary">Today&apos;s check-in</p>
        {['Stress', 'Sleep', 'Mood'].map((label, i) => (
          <div key={label} className="rounded-xl border border-black/5 bg-[#F9F9F9] p-3">
            <div className="flex items-center justify-between text-xs text-ink-secondary">
              <span>{label}</span>
              <span className="text-brand-500">{[3, 4, 3][i]}/5</span>
            </div>
            <div className="mt-2 h-1.5 w-full rounded-full bg-black/5">
              <div className="h-1.5 rounded-full bg-brand-500" style={{ width: `${[60, 80, 60][i]}%` }} />
            </div>
          </div>
        ))}
      </div>
    ),
  },
  {
    step: '02',
    title: 'Analyze',
    desc: 'The backend API stores the entry and sends it to Gemini for non-clinical analysis.',
    mock: (
      <div className="flex h-full flex-col items-center justify-center gap-3 py-6 text-center">
        <span className="flex h-12 w-12 animate-pulse items-center justify-center rounded-full bg-brand-500/10 text-xl">
          ⟳
        </span>
        <p className="text-sm font-medium text-ink">Analyzing entry…</p>
        <p className="max-w-[220px] text-xs text-ink-faint">
          Minimal fields sent to the AI provider. No diagnosis is generated.
        </p>
      </div>
    ),
  },
  {
    step: '03',
    title: 'Understand',
    desc: 'Personnel see trends and plain-language observations on their personal dashboard.',
    mock: (
      <div>
        <p className="text-xs font-semibold text-ink-secondary">Your trend</p>
        <AnimatedBars
          className="mt-3 flex h-20 gap-2"
          values={[40, 55, 48, 70, 60]}
          wrapperClassName="flex h-full flex-1 flex-col justify-end"
          barClassName="w-full rounded-full bg-gradient-to-t from-brand-500 to-brand-400"
        />
        <p className="mt-3 rounded-lg bg-[#F9F9F9] p-3 text-xs leading-relaxed text-[#374151]">
          Your mood has been steady. Sleep dipped slightly — nothing urgent to flag.
        </p>
      </div>
    ),
  },
  {
    step: '04',
    title: 'Support',
    desc: 'Aggregated, anonymised patterns reach the admin dashboard to guide welfare initiatives.',
    mock: (
      <div>
        <p className="text-xs font-semibold text-ink-secondary">Organisation view</p>
        <div className="mt-3 rounded-xl border border-black/5 bg-[#F9F9F9] p-4">
          <p className="text-2xl font-semibold text-ink">Minimum group: 8</p>
          <p className="mt-1 text-xs text-ink-faint">Individual scores are never shown to admins.</p>
        </div>
        <div className="mt-3 flex gap-2">
          <span className="rounded-full bg-brand-500/10 px-3 py-1 text-[11px] font-medium text-brand-500">
            Fatigue trending ↑
          </span>
        </div>
      </div>
    ),
  },
];

export default function HowItWorks() {
  const [active, setActive] = useState(0);
  const mockRef = useRef<HTMLDivElement>(null);
  const current = steps[active];

  useEffect(() => {
    const el = mockRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    animate(el, {
      opacity: [0, 1],
      translateY: [10, 0],
      duration: 400,
      ease: 'outQuad',
    });
  }, [active]);

  return (
    <section id="how-it-works" className="mx-auto max-w-6xl px-6 py-24">
      <Reveal className="mx-auto max-w-2xl text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-white px-3 py-1 text-xs font-semibold uppercase tracking-wide text-brand-500">
          <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />
          How it works
        </span>
        <h2 className="mt-4 font-display text-3xl font-semibold tracking-[-0.015em] text-ink sm:text-[40px]">
          From a two-minute check-in to <span className="italic text-brand-500">organisational insight</span>.
        </h2>
      </Reveal>

      <div className="mx-auto mt-10 flex max-w-2xl flex-wrap justify-center gap-x-8 gap-y-3">
        {steps.map((s, i) => (
          <button
            key={s.step}
            onClick={() => setActive(i)}
            className={`border-b-2 pb-2 text-sm font-medium transition ${
              active === i ? 'border-brand-500 text-ink' : 'border-transparent text-ink-faint hover:text-ink-secondary'
            }`}
          >
            {s.step}. {s.title}
          </button>
        ))}
      </div>

      <Reveal className="mt-10 overflow-hidden rounded-[32px] bg-brand-500 p-3 shadow-[0_30px_80px_-30px_rgba(16,40,30,0.4)]">
        <div className="grid gap-0 rounded-[26px] bg-brand-500 md:grid-cols-2">
          <div className="flex flex-col justify-center p-10 sm:p-14">
            <span className="text-5xl font-semibold text-white/30">{current.step}</span>
            <h3 className="mt-4 text-2xl font-semibold text-white sm:text-3xl">{current.title}</h3>
            <p className="mt-3 max-w-xs text-[15px] leading-relaxed text-white/75">{current.desc}</p>
          </div>
          <div className="flex items-center justify-center bg-white p-6 sm:p-10 md:rounded-l-[48px]">
            <div ref={mockRef} className="w-full max-w-xs rounded-2xl border border-black/5 bg-white p-5 shadow-sm">
              {current.mock}
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
