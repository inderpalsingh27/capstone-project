'use client';

import { useState } from 'react';
import { METRICS, dayLabel, localDay, streakLength, type Metric } from '@/lib/metrics';
import type { Analysis, Assessment } from '@/lib/types';
import { useApi } from '@/lib/useApi';
import { ErrorNote, Loading, PRIMARY, CARD } from '@/components/app/Status';
import { IconClipboard, IconChat, IconMoon, IconBattery, IconSmile, IconFlame, IconExpand } from '@/components/icons/LineIcons';
import AssistantAvatar from '@/components/app/AssistantAvatar';
import WellbeingRing from '@/components/app/WellbeingRing';
import TrendArea from '@/components/app/TrendArea';
import CheckinHeatmap from '@/components/app/CheckinHeatmap';
import StatTile, { type StatTone } from '@/components/app/StatTile';
import Modal from '@/components/app/Modal';
import type { Screen } from '../nav';

const METRIC_ICON: Partial<Record<Metric, typeof IconMoon>> = {
  sleep: IconMoon,
  fatigue: IconBattery,
  mood: IconSmile,
};

const METRIC_TONE: Partial<Record<Metric, StatTone>> = {
  sleep: 'sky',
  fatigue: 'amber',
  mood: 'brand',
};

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}

const RANGES = [14, 30, 70] as const;

export default function Dashboard({ onNavigate, name }: { onNavigate: (s: Screen) => void; name: string }) {
  const { data, error, reload } = useApi<{ history: Assessment[]; lastAnalysis: Analysis | null }>('/dashboard/me');
  const [chartExpanded, setChartExpanded] = useState(false);
  const [range, setRange] = useState<(typeof RANGES)[number]>(14);

  if (error) return <ErrorNote message={error} onRetry={reload} />;
  if (!data) return <Loading />;

  const history = data.history.map((e) => ({ ...e, label: dayLabel(e.date) }));
  const { lastAnalysis } = data;

  if (history.length === 0) {
    return (
      <div className={`${CARD} py-16 text-center`}>
        <h2 className="font-display text-2xl font-semibold text-ink">
          {greeting()}, {name}
        </h2>
        <p className="mx-auto mt-2 max-w-sm text-sm text-ink-secondary">
          Your trend will appear here after your first check-in. It takes about two minutes.
        </p>
        <button onClick={() => onNavigate('checkin')} className={`mt-6 ${PRIMARY}`}>
          Start check-in
        </button>
      </div>
    );
  }

  const from = new Date();
  from.setDate(from.getDate() - range + 1);
  const trendWindow = history.filter((e) => e.date >= localDay(from));
  const labelEvery = Math.max(1, Math.ceil(trendWindow.length / 8));
  const recent = history.slice(-7);
  const latest = history[history.length - 1];
  const delta = latest.wellbeing - recent[0].wellbeing;
  const streak = streakLength(history.map((e) => e.date));

  return (
    <div className="stagger space-y-6">
      <div className="relative overflow-hidden rounded-[32px] bg-brand-900 p-7 text-white sm:p-9">
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="absolute -left-24 -top-28 h-72 w-72 rounded-full bg-brand-400/25 blur-3xl" />
          <div className="absolute -bottom-32 -right-16 h-80 w-80 rounded-full bg-brand-500/20 blur-3xl" />
          <div className="absolute left-1/3 top-0 h-40 w-40 rounded-full bg-brand-300/10 blur-2xl" />
        </div>
        <div className="relative flex flex-col items-start gap-7 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs uppercase tracking-wide text-white/50">{greeting()}</p>
            <h2 className="mt-1 font-display text-2xl font-semibold sm:text-[28px]">{name}</h2>
            <p className="mt-2 max-w-xs text-sm leading-relaxed text-white/70">
              {delta >= 0
                ? "You're trending up this week — whatever you're doing, keep it going."
                : 'A slightly quieter week in your readings. Worth a look at the trend below.'}
            </p>
            <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium text-white/90">
              <IconFlame className="h-3.5 w-3.5 text-amber-300" />
              {streak}-day check-in streak
            </span>
          </div>
          <WellbeingRing value={latest.wellbeing} tone="dark" size={116} />
        </div>
      </div>

      <div className="stagger grid gap-4 sm:grid-cols-3">
        {METRICS.slice(1, 4).map((m) => {
          const Icon = METRIC_ICON[m.key];
          const spark = recent.map((e) => e.scores[m.key]);
          const weekAgo = recent[0].scores[m.key];
          const today = latest.scores[m.key];
          const deltaPercent = Math.round(((today - weekAgo) / 5) * 100);
          if (!Icon) return null;
          return (
            <StatTile
              key={m.key}
              label={m.label}
              value={`${today}/5`}
              icon={Icon}
              sparkValues={spark}
              deltaPercent={deltaPercent}
              tone={METRIC_TONE[m.key] ?? 'brand'}
            />
          );
        })}
      </div>

      <div className="grid gap-5 sm:grid-cols-[1.3fr_1fr]">
        <div className="rounded-[28px] bg-white p-7 shadow-[0_1px_2px_rgba(145,158,171,0.16),0_12px_28px_-12px_rgba(145,158,171,0.32)]">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-ink">Wellbeing trend</h3>
              <p className="mt-1 text-xs text-ink-secondary">Composite score</p>
              <div className="mt-2 flex gap-1" role="group" aria-label="Date range">
                {RANGES.map((r) => (
                  <button
                    key={r}
                    onClick={() => setRange(r)}
                    aria-pressed={range === r}
                    className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${range === r ? 'bg-ink text-white' : 'bg-black/[0.04] text-ink-secondary'}`}
                  >
                    {r} days
                  </button>
                ))}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-brand-500/10 px-2.5 py-1 text-[11px] font-medium text-brand-600">
                {delta >= 0 ? 'Trending up' : 'Trending down'}
              </span>
              <button
                onClick={() => setChartExpanded(true)}
                aria-label="Expand chart"
                title="Expand chart"
                className="flex h-7 w-7 items-center justify-center rounded-full text-ink-faint transition hover:bg-black/[0.04] hover:text-ink-secondary"
              >
                <IconExpand className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
          {trendWindow.length > 1 ? (
            <TrendArea
              values={trendWindow.map((e) => e.wellbeing)}
              labels={trendWindow.filter((_, i) => i % labelEvery === 0).map((e) => e.label.slice(0, 3))}
              pointLabels={trendWindow.map((e) => e.label)}
              height={176}
            />
          ) : (
            <p className="py-14 text-center text-sm text-ink-faint">A trend appears after two check-ins in this range.</p>
          )}
        </div>

        <div className="rounded-[28px] bg-gradient-to-b from-brand-50/70 to-white p-7 shadow-[0_1px_2px_rgba(145,158,171,0.16),0_12px_28px_-12px_rgba(145,158,171,0.32)]">
          <AssistantAvatar size="h-10 w-10" />
          <p className="mt-4 text-xs font-medium uppercase tracking-wide text-ink-muted">Latest observation</p>
          <p className="mt-2 text-[13px] leading-relaxed text-ink-secondary">
            {lastAnalysis?.summary ?? 'Complete a check-in to see a plain-language observation here.'}
          </p>
          <button
            onClick={() => onNavigate(lastAnalysis ? 'assistant' : 'checkin')}
            className="mt-4 flex items-center gap-1.5 text-xs font-medium text-brand-600 transition active:scale-[0.97]"
          >
            {lastAnalysis ? (
              <>
                <IconChat className="h-3.5 w-3.5" /> Ask the assistant
              </>
            ) : (
              <>
                <IconClipboard className="h-3.5 w-3.5" /> Start check-in
              </>
            )}
          </button>
        </div>
      </div>

      <div className="rounded-[28px] bg-white p-7 shadow-[0_1px_2px_rgba(145,158,171,0.16),0_12px_28px_-12px_rgba(145,158,171,0.32)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-ink">Check-in consistency</h3>
            <p className="mt-1 text-xs text-ink-secondary">Last 10 weeks — darker means a stronger composite score.</p>
          </div>
          <div className="flex items-center gap-1.5 text-[10px] text-ink-faint">
            <span>Less</span>
            {['bg-black/[0.04]', 'bg-brand-500/20', 'bg-brand-500/45', 'bg-brand-500/70', 'bg-brand-600'].map((c) => (
              <span key={c} className={`h-[11px] w-[11px] rounded-[3px] ${c}`} />
            ))}
            <span>More</span>
          </div>
        </div>
        <div className="mt-5 overflow-x-auto overflow-y-visible py-3">
          <CheckinHeatmap history={history} weeks={10} />
        </div>
      </div>

      <div className="rounded-2xl bg-white p-6 shadow-[0_1px_2px_rgba(145,158,171,0.16),0_12px_28px_-12px_rgba(145,158,171,0.32)]">
        <h3 className="text-sm font-semibold text-ink">Recent check-ins</h3>
        <ul className="stagger mt-3 divide-y divide-black/[0.05]">
          {history
            .slice(-5)
            .reverse()
            .map((e) => (
              <li key={e.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                <div className="flex items-center gap-2.5">
                  <span
                    className={`h-2.5 w-2.5 flex-none rounded-full ${
                      e.wellbeing < 50 ? 'bg-amber-400' : e.wellbeing < 70 ? 'bg-brand-400' : 'bg-brand-600'
                    }`}
                  />
                  <span className="text-ink-secondary">{e.label}</span>
                </div>
                <span className="font-medium text-ink">{e.wellbeing}</span>
              </li>
            ))}
        </ul>
      </div>

      <Modal open={chartExpanded} onClose={() => setChartExpanded(false)} title="Wellbeing trend">
        <p className="mb-5 mt-1 text-xs text-ink-secondary">Last {range} days, composite score</p>
        {trendWindow.length > 1 ? (
          <TrendArea
            values={trendWindow.map((e) => e.wellbeing)}
            labels={trendWindow.filter((_, i) => i % labelEvery === 0).map((e) => e.label.slice(0, 3))}
            pointLabels={trendWindow.map((e) => e.label)}
            height={320}
          />
        ) : (
          <p className="py-20 text-center text-sm text-ink-faint">A trend appears after two check-ins in this range.</p>
        )}
      </Modal>
    </div>
  );
}
