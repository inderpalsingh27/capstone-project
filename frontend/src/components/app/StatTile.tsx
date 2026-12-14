import Sparkline from '@/components/app/Sparkline';
import { IconTrend } from '@/components/icons/LineIcons';

export type StatTone = 'brand' | 'sky' | 'amber';

const TONE: Record<StatTone, { tint: string; badge: string; blob: string; spark: string; text: string }> = {
  brand: {
    tint: 'from-brand-50 to-white',
    badge: 'bg-brand-500/15 text-brand-700',
    blob: 'bg-brand-400/30',
    spark: 'text-brand-500',
    text: 'text-brand-700',
  },
  sky: {
    tint: 'from-sky-50 to-white',
    badge: 'bg-sky-500/15 text-sky-700',
    blob: 'bg-sky-400/30',
    spark: 'text-sky-500',
    text: 'text-sky-700',
  },
  amber: {
    tint: 'from-amber-50 to-white',
    badge: 'bg-amber-500/15 text-amber-700',
    blob: 'bg-amber-400/30',
    spark: 'text-amber-500',
    text: 'text-amber-700',
  },
};

export default function StatTile({
  label,
  value,
  icon: Icon,
  sparkValues,
  deltaPercent,
  tone = 'brand',
}: {
  label: string;
  value: string;
  icon: (props: { className?: string }) => React.ReactElement;
  sparkValues: number[];
  deltaPercent?: number;
  tone?: StatTone;
}) {
  const t = TONE[tone];
  const showDelta = !!deltaPercent;

  return (
    <div
      className={`lift relative overflow-hidden rounded-2xl bg-gradient-to-br p-5 shadow-[0_1px_2px_rgba(145,158,171,0.16),0_10px_22px_-10px_rgba(145,158,171,0.32)] transition-shadow duration-200 hover:shadow-[0_2px_4px_rgba(145,158,171,0.2),0_16px_32px_-12px_rgba(145,158,171,0.4)] ${t.tint}`}
    >
      <div aria-hidden className={`pointer-events-none absolute -bottom-10 -left-10 h-32 w-32 rounded-full blur-2xl ${t.blob}`} />

      <div className="relative flex items-start justify-between">
        <span className={`flex h-10 w-10 items-center justify-center rounded-[11px] ${t.badge}`}>
          <Icon className="h-5 w-5" />
        </span>
        {showDelta && (
          <span className={`flex items-center gap-1 text-xs font-semibold ${t.text}`}>
            <IconTrend className={`h-3.5 w-3.5 ${deltaPercent! < 0 ? '-scale-y-100' : ''}`} />
            {deltaPercent! > 0 ? '+' : ''}
            {deltaPercent}%
          </span>
        )}
      </div>

      <div className="relative mt-4 flex items-end justify-between gap-2">
        <div className="min-w-0">
          <p className="text-xs font-medium text-ink-muted">{label}</p>
          <p className="mt-1 text-2xl font-semibold text-ink">{value}</p>
        </div>
        <Sparkline values={sparkValues} className={`h-7 w-[64px] flex-none ${t.spark}`} />
      </div>
    </div>
  );
}
