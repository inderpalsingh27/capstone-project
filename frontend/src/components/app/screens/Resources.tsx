'use client';

import { IconBook } from '@/components/icons/LineIcons';

export default function Resources() {
  return (
    <div className="flex min-h-[calc(100vh-220px)] flex-col items-center justify-center rounded-[28px] border border-black/[0.06] bg-white p-8 text-center shadow-[0_1px_2px_rgba(16,24,40,0.04),0_16px_40px_-20px_rgba(16,24,40,0.12)]">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-500/10 text-brand-600">
        <IconBook className="h-6 w-6" />
      </span>
      <span className="mt-5 rounded-full bg-brand-500/10 px-3 py-1 text-xs font-medium text-brand-600">
        Coming soon
      </span>
      <h2 className="mt-3 font-display text-xl font-semibold text-ink">Resources</h2>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-ink-secondary">
        Welfare initiatives and support programs are currently being curated and will be available here soon.
      </p>
    </div>
  );
}

/*
import { useState } from 'react';
import Image from 'next/image';
import { INITIATIVES } from '@/lib/mockData';
import { IconCheck, IconMoon, IconUsers, IconScale, IconTrend } from '@/components/icons/LineIcons';

const STATUS_STYLE: Record<string, string> = {
  active: 'bg-brand-500/10 text-brand-600',
  draft: 'bg-black/[0.05] text-ink-faint',
  completed: 'bg-black/[0.05] text-ink-faint',
};

const INITIATIVE_ICON: Record<string, typeof IconMoon> = {
  i1: IconMoon,
  i2: IconUsers,
  i3: IconScale,
  i4: IconTrend,
};

export default function Resources() {
  const [interested, setInterested] = useState<Record<string, boolean>>({});
  const visible = INITIATIVES.filter((i) => i.status !== 'draft');

  return (
    <div className="space-y-5">
      <div className="relative h-44 overflow-hidden rounded-[28px] border border-black/[0.06] sm:h-52">
        {/* Photo: colleagues at an informal peer check-in — unsplash.com/photos/d36d9892f0dc, Unsplash License * /}
        <Image
          src="/images/resources-support-group.jpg"
          alt="Colleagues checking in with one another informally"
          fill
          sizes="(min-width: 1024px) 896px, 100vw"
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-r from-brand-900/85 via-brand-900/35 to-transparent" />
        <div className="absolute inset-y-0 left-0 flex max-w-sm flex-col justify-center p-6 sm:p-8">
          <p className="text-xs font-medium uppercase tracking-wide text-white/60">Welfare initiatives</p>
          <p className="mt-1.5 font-display text-lg font-semibold leading-snug text-white sm:text-xl">
            Programs run by people, for people — opt in whenever you&rsquo;re ready.
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
      {visible.map((i) => {
        const Icon = INITIATIVE_ICON[i.id] ?? IconMoon;
        return (
        <div key={i.id} className="rounded-[24px] border border-black/[0.06] bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="flex h-10 w-10 items-center justify-center rounded-[12px] bg-brand-500/10 text-brand-600">
              <Icon className="h-5 w-5" />
            </span>
            <span className={`rounded-full px-2.5 py-1 text-[11px] font-medium capitalize ${STATUS_STYLE[i.status]}`}>
              {i.status}
            </span>
          </div>
          <h3 className="mt-4 text-base font-semibold text-ink">{i.title}</h3>
          <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">{i.description}</p>
          <p className="mt-3 text-xs text-ink-faint">{i.audience}</p>
          <button
            onClick={() => setInterested((s) => ({ ...s, [i.id]: !s[i.id] }))}
            disabled={i.status !== 'active'}
            className={`mt-4 flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-40 ${
              interested[i.id] ? 'bg-brand-500 text-white' : 'border border-black/[0.1] text-ink-secondary hover:border-black/20'
            }`}
          >
            {interested[i.id] && <IconCheck className="h-3 w-3" />}
            {interested[i.id] ? "You're in" : "I'm interested"}
          </button>
        </div>
        );
      })}
      </div>
    </div>
  );
}
*/
