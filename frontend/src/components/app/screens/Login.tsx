'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { animate } from 'animejs';
import { IconShieldLock, IconUser, IconUsers } from '@/components/icons/LineIcons';
import Logomark from '@/components/icons/Logomark';
import BrandBackdrop from '@/components/app/BrandBackdrop';
import type { Role } from '../nav';

export default function Login({ onContinue }: { onContinue: (role: Role, name: string) => void }) {
  const [consent, setConsent] = useState(true);
  const [name, setName] = useState('');
  const cardRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;
    if (cardRef.current) animate(cardRef.current, { opacity: [0, 1], translateY: [18, 0], duration: 500, ease: 'outQuad' });
    if (imageRef.current) animate(imageRef.current, { opacity: [0, 1], scale: [1.04, 1], duration: 700, ease: 'outQuad' });
  }, []);

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-[#F9F9F9] p-5">
      <BrandBackdrop />
      <div className="relative grid w-full max-w-5xl overflow-hidden rounded-[32px] border border-black/[0.06] bg-white/90 shadow-[0_1px_2px_rgba(16,24,40,0.04),0_24px_60px_-24px_rgba(16,24,40,0.16)] backdrop-blur-xl lg:min-h-[720px] lg:grid-cols-[1.05fr_1fr]">
        <div ref={imageRef} className="relative hidden min-h-[720px] lg:block">
          {/* Photo: a clinician and patient in conversation — unsplash.com/photos/tl447mekwuQ, Unsplash License */}
          <Image
            src="/images/login-clinician.jpg"
            alt="A welfare clinician talking with a patient"
            fill
            sizes="(min-width: 1024px) 540px, 0px"
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-t from-brand-900/90 via-brand-900/20 to-brand-900/5" />
          <div className="absolute inset-x-0 bottom-0 p-10">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-xs font-medium text-white/90 backdrop-blur">
              <IconShieldLock className="h-3.5 w-3.5" />
              Confidential by design
            </span>
            <p className="mt-4 max-w-xs font-display text-2xl font-semibold leading-snug text-white">
              Support that notices early, without watching over your shoulder.
            </p>
          </div>
        </div>

        <div ref={cardRef} className="flex flex-col justify-center p-8 sm:p-10 lg:p-14">
          <Logomark className="h-11 w-11" />
          <h1 className="mt-5 font-display text-2xl font-semibold tracking-[-0.01em] text-ink">Welfare Monitor</h1>
          <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
            A voluntary wellness channel for uniformed-force personnel. Sign in to continue.
          </p>

          <label className="mt-7 block text-xs font-medium text-ink-secondary">Name</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. J. Alvarez"
            className="mt-1.5 w-full rounded-[12px] border border-black/[0.08] bg-[#FBFBFA] px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-brand-500/50 focus:bg-white focus:ring-2 focus:ring-brand-500/15"
          />

          <label className="mt-5 flex items-start gap-2.5 text-xs leading-relaxed text-ink-secondary">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              className="mt-0.5 h-4 w-4 flex-none rounded border-black/20 text-brand-500 focus:ring-brand-500/30"
            />
            I understand participation is voluntary, data is synthetic in this prototype, and this is not a clinical or
            surveillance tool.
          </label>

          <div className="mt-6 flex items-center gap-2 rounded-xl bg-black/[0.03] px-3.5 py-2.5 text-xs text-ink-faint">
            <IconShieldLock className="h-4 w-4 flex-none text-ink-muted" />
            Encrypted in transit and at rest. Role-based access control.
          </div>

          <div className="mt-6 grid gap-2.5">
            <button
              disabled={!consent}
              onClick={() => onContinue('personnel', name.trim() || 'J. Alvarez')}
              className="flex items-center justify-center gap-2 rounded-[12px] bg-brand-500 px-4 py-3 text-sm font-medium text-white transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <IconUser className="h-4 w-4" />
              Continue as Personnel
            </button>
            <button
              disabled={!consent}
              onClick={() => onContinue('admin', name.trim() || 'R. Chen')}
              className="flex items-center justify-center gap-2 rounded-[12px] border border-black/[0.1] px-4 py-3 text-sm font-medium text-ink transition hover:border-black/20 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <IconUsers className="h-4 w-4" />
              Continue as Welfare Administrator
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
