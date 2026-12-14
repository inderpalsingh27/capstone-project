'use client';

import { useState } from 'react';
import AnimatedBars from '@/components/motion/AnimatedBars';
import { useApi } from '@/lib/useApi';
import { useCountUp } from '@/lib/useCountUp';
import type { Overview, PatternFlag } from '@/lib/types';
import { ErrorNote, Loading } from '@/components/app/Status';
import { IconFlag, IconUsers, IconTrend, IconShieldLock } from '@/components/icons/LineIcons';

const RANGES = [
  { key: '7', label: '7 weeks' },
  { key: '14', label: '14 weeks' },
] as const;

function CountUp({ value }: { value: number | null }) {
  const shown = useCountUp(value ?? 0);
  return <>{value === null ? '—' : shown}</>;
}

export default function AdminOverview() {
  const [range, setRange] = useState<'7' | '14'>('14');
  const overview = useApi<Overview>(`/admin/overview?weeks=${range}`);
  const flags = useApi<{ flags: PatternFlag[] }>('/admin/flags');

  const error = overview.error ?? flags.error;
  if (error) {
    return <ErrorNote message={error} onRetry={() => { overview.reload(); flags.reload(); }} />;
  }
  if (!overview.data || !flags.data) return <Loading />;
  const { participating, orgScore, minGroupSize, trend } = overview.data;

  return (
    <div className="stagger space-y-6">
      <div className="stagger grid gap-4 sm:grid-cols-3">
        <div className="lift rounded-2xl border border-black/[0.06] bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs text-ink-muted">Participating personnel</p>
            <span className="flex h-7 w-7 items-center justify-center rounded-[9px] bg-brand-500/10 text-brand-600">
              <IconUsers className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 text-2xl font-semibold text-ink"><CountUp value={participating} /></p>
        </div>
        <div className="lift rounded-2xl border border-black/[0.06] bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs text-ink-muted">Org wellbeing score</p>
            <span className="flex h-7 w-7 items-center justify-center rounded-[9px] bg-brand-500/10 text-brand-600">
              <IconTrend className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 text-2xl font-semibold text-ink"><CountUp value={orgScore} /></p>
        </div>
        <div className="lift rounded-2xl border border-black/[0.06] bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs text-ink-muted">Minimum group size</p>
            <span className="flex h-7 w-7 items-center justify-center rounded-[9px] bg-brand-500/10 text-brand-600">
              <IconShieldLock className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 text-2xl font-semibold text-ink">{minGroupSize}</p>
        </div>
      </div>

      <div className="rounded-[28px] border border-black/[0.06] bg-white p-7 shadow-[0_1px_2px_rgba(16,24,40,0.04),0_16px_40px_-20px_rgba(16,24,40,0.12)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-semibold text-ink">Organisation-wide trend</h3>
            <p className="mt-1 text-xs text-ink-secondary">Aggregated composite wellbeing score, never individual.</p>
          </div>
          <div className="flex gap-1 rounded-full bg-black/[0.04] p-1">
            {RANGES.map((r) => (
              <button
                key={r.key}
                onClick={() => setRange(r.key)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                  range === r.key ? 'bg-white text-ink shadow-sm' : 'text-ink-faint'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>
        {trend.length ? (
          <AnimatedBars className="mt-6" values={trend.map((t) => t.value)} labels={trend.map((t) => t.label)} height="h-32" />
        ) : (
          <p className="py-12 text-center text-sm text-ink-faint">
            Not enough participants yet. Figures appear once at least {minGroupSize} people have checked in.
          </p>
        )}
      </div>

      <div className="rounded-[24px] border border-black/[0.06] bg-white p-6">
        <div className="flex items-center gap-2.5">
          <IconFlag className="h-4 w-4 text-ink-muted" />
          <h3 className="text-sm font-semibold text-ink">Non-clinical pattern flags</h3>
        </div>
        <ul className="stagger mt-4 space-y-2.5">
          {flags.data.flags.length === 0 && <li className="text-sm text-ink-faint">No unit patterns stand out right now.</li>}
          {flags.data.flags.map((f) => (
            <li
              key={f.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-black/[0.06] bg-[#FBFBFA] p-4"
            >
              <div>
                <p className="text-sm font-medium text-ink">{f.unit}</p>
                <p className="mt-0.5 text-xs text-ink-secondary">
                  {f.metric} {f.direction === 'up' ? '↑' : '↓'} — {f.note}
                </p>
              </div>
              <span className="flex items-center gap-1.5 rounded-full bg-black/[0.04] px-2.5 py-1 text-[11px] font-medium text-ink-secondary">
                <IconUsers className="h-3 w-3" />
                {f.groupSize} personnel
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
