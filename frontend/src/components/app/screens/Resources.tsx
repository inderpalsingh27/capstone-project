'use client';

import { useState } from 'react';
import Image from 'next/image';
import { api, errorMessage } from '@/lib/api';
import { useApi } from '@/lib/useApi';
import type { Initiative } from '@/lib/types';
import { ErrorNote, Loading } from '@/components/app/Status';
import { IconCheck, IconMoon, IconUsers, IconScale, IconTrend } from '@/components/icons/LineIcons';

const STATUS_STYLE: Record<string, string> = {
  active: 'bg-brand-500/10 text-brand-600',
  draft: 'bg-black/[0.05] text-ink-faint',
  completed: 'bg-black/[0.05] text-ink-faint',
};

const ICONS = [IconMoon, IconUsers, IconScale, IconTrend];

export default function Resources() {
  const { data, error, reload } = useApi<{ initiatives: Initiative[] }>('/initiatives');
  const [actionError, setActionError] = useState<string | null>(null);

  async function toggle(item: Initiative) {
    setActionError(null);
    try {
      await api(`/initiatives/${item.id}/interest`, 'POST', { interested: !item.interested });
      reload();
    } catch (err) {
      setActionError(errorMessage(err));
    }
  }

  if (error) return <ErrorNote message={error} onRetry={reload} />;
  if (!data) return <Loading />;
  const visible = data.initiatives;

  return (
    <div className="space-y-5">
      <div className="relative h-44 overflow-hidden rounded-[28px] border border-black/[0.06] sm:h-52">
        {/* Photo: colleagues at an informal peer check-in — unsplash.com/photos/d36d9892f0dc, Unsplash License */}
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

      {actionError && <ErrorNote message={actionError} />}
      {visible.length === 0 && (
        <p className="py-8 text-center text-sm text-ink-faint">No welfare initiatives are open right now.</p>
      )}

      <div className="stagger grid gap-4 sm:grid-cols-2">
      {visible.map((i, index) => {
        const Icon = ICONS[index % ICONS.length];
        return (
        <div key={i.id} className="lift rounded-[24px] border border-black/[0.06] bg-white p-6 shadow-sm">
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
            onClick={() => toggle(i)}
            aria-pressed={!!i.interested}
            disabled={i.status !== 'active'}
            className={`mt-4 flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-40 ${
              i.interested ? 'bg-brand-500 text-white' : 'border border-black/[0.1] text-ink-secondary hover:border-black/20'
            }`}
          >
            {i.interested && <IconCheck className="h-3 w-3" />}
            {i.interested ? "You're in" : "I'm interested"}
          </button>
        </div>
        );
      })}
      </div>
    </div>
  );
}
