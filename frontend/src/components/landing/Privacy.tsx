'use client';

import { useEffect, useRef } from 'react';
import { animate } from 'animejs';
import Reveal from '@/components/motion/Reveal';
import Counter from '@/components/motion/Counter';

const guardrails = [
  'Output is never presented as a medical or psychological diagnosis',
  'Never used for promotion, discipline, recruitment, security clearance or fitness-for-duty decisions',
  'No inference of sensitive attributes the user has not provided',
  'Minimal personal data sent to the AI provider',
  'Serious safety concerns are directed to human or emergency support',
];

function GlowShield() {
  const ref = useRef<SVGCircleElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const animation = animate(el, {
      r: [108, 116, 108],
      opacity: [0.55, 0.8, 0.55],
      duration: 3200,
      loop: true,
      ease: 'inOutSine',
    });
    return () => {
      animation.revert();
    };
  }, []);

  return (
    <svg viewBox="0 0 240 240" className="h-56 w-56 sm:h-72 sm:w-72" fill="none">
      <defs>
        <radialGradient id="shieldGlow" cx="50%" cy="45%" r="60%">
          <stop offset="0%" stopColor="#6FC6A0" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#6FC6A0" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="shieldLine" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#9CE0C0" />
          <stop offset="100%" stopColor="#2B7F5C" />
        </linearGradient>
      </defs>
      <circle ref={ref} cx="120" cy="120" r="110" fill="url(#shieldGlow)" />
      <path
        d="M120 32 L188 58 V118 C188 162 160 192 120 208 C80 192 52 162 52 118 V58 Z"
        stroke="url(#shieldLine)"
        strokeWidth="2.5"
        fill="rgba(255,255,255,0.03)"
      />
      <path
        d="M90 120 L110 140 L152 96"
        stroke="#D7F5E6"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="120" cy="120" r="78" stroke="#9CE0C0" strokeOpacity="0.25" strokeWidth="1" />
      <circle cx="120" cy="120" r="95" stroke="#9CE0C0" strokeOpacity="0.15" strokeWidth="1" />
    </svg>
  );
}

export default function Privacy() {
  return (
    <section id="privacy" className="relative overflow-hidden bg-brand-900 py-24">
      <div
        className="pointer-events-none absolute inset-0"
        style={{ background: 'radial-gradient(70% 60% at 85% 10%, rgba(111,198,160,0.18), transparent)' }}
      />
      <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-6 md:grid-cols-2">
        <Reveal className="order-2 flex justify-center md:order-1" y={0}>
          <GlowShield />
        </Reveal>

        <Reveal className="order-1 md:order-2">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-[#9CE0C0]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#9CE0C0]" />
            Privacy &amp; AI guardrails
          </span>
          <h2 className="mt-4 font-display text-3xl font-semibold leading-tight tracking-[-0.015em] text-white sm:text-[40px]">
            Designed to support people, <span className="italic text-[#9CE0C0]">not watch them</span>.
          </h2>

          <div className="mt-8 flex gap-10">
            <div>
              <p className="text-3xl font-semibold text-white">
                <Counter to={100} suffix="%" />
              </p>
              <p className="mt-1 text-xs text-white/50">Voluntary participation</p>
            </div>
            <div>
              <p className="text-3xl font-semibold text-white">
                <Counter to={0} />
              </p>
              <p className="mt-1 text-xs text-white/50">Diagnoses ever issued</p>
            </div>
          </div>

          <ul className="mt-8 grid gap-3 sm:grid-cols-2">
            {guardrails.map((item) => (
              <li
                key={item}
                className="flex gap-3 rounded-xl border border-white/10 bg-white/5 p-4 text-sm leading-relaxed text-white/70"
              >
                <span className="mt-0.5 flex-none text-[#9CE0C0]">●</span>
                {item}
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
