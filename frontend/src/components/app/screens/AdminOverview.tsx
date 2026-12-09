'use client';

import { useState } from 'react';
import AnimatedBars from '@/components/motion/AnimatedBars';
import { ADMIN_TREND, ADMIN_TREND_LABELS, PATTERN_FLAGS } from '@/lib/mockData';
import { IconFlag, IconUsers, IconTrend, IconShieldLock } from '@/components/icons/LineIcons';

const RANGES = [
  { key: '7', label: '7 weeks' },
  { key: '14', label: '14 weeks' },
] as const;

export default function AdminOverview() {
  const [range, setRange] = useState<'7' | '14'>('14');
  const n = range === '7' ? 7 : 14;
  const values = ADMIN_TREND.slice(-n);
  const labels = ADMIN_TREND_LABELS.slice(-n);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-black/[0.06] bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs text-ink-muted">Participating personnel</p>
            <span className="flex h-7 w-7 items-center justify-center rounded-[9px] bg-brand-500/10 text-brand-600">
              <IconUsers className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 text-2xl font-semibold text-ink">312</p>
        </div>
        <div className="rounded-2xl border border-black/[0.06] bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs text-ink-muted">Org wellbeing score</p>
            <span className="flex h-7 w-7 items-center justify-center rounded-[9px] bg-brand-500/10 text-brand-600">
              <IconTrend className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 text-2xl font-semibold text-ink">{ADMIN_TREND[ADMIN_TREND.length - 1]}</p>
        </div>
        <div className="rounded-2xl border border-black/[0.06] bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs text-ink-muted">Minimum group size</p>
            <span className="flex h-7 w-7 items-center justify-center rounded-[9px] bg-brand-500/10 text-brand-600">
              <IconShieldLock className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 text-2xl font-semibold text-ink">8</p>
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
        <AnimatedBars className="mt-6" values={values} labels={labels} height="h-32" />
      </div>

      <div className="rounded-[24px] border border-black/[0.06] bg-white p-6">
        <div className="flex items-center gap-2.5">
          <IconFlag className="h-4 w-4 text-ink-muted" />
          <h3 className="text-sm font-semibold text-ink">Non-clinical pattern flags</h3>
        </div>
        <ul className="mt-4 space-y-2.5">
          {PATTERN_FLAGS.map((f) => (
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
