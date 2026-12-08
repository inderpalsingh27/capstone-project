import AnimatedBars from '@/components/motion/AnimatedBars';

const bars = [38, 52, 44, 61, 49, 67, 58];
const days = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

export default function DashboardMock() {
  return (
    <div className="relative mx-auto mt-16 max-w-4xl">
      <div className="rounded-[28px] border border-black/5 bg-white p-3 shadow-[0_30px_80px_-30px_rgba(16,40,30,0.35)] sm:p-4">
        <div className="rounded-[20px] border border-black/5 bg-[#FBFBFA] p-5 sm:p-7">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[15px] font-semibold text-ink">Welcome back, J.</p>
              <p className="mt-0.5 text-xs text-ink-secondary">Your check-in trend for the last 7 days</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="hidden rounded-full border border-black/10 bg-white px-3 py-1.5 text-xs text-ink-secondary sm:inline-block">
                Last 7 days
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-full border border-black/10 bg-white text-ink-secondary">
                ⋯
              </span>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              ['Mood', '72', '+6 vs last wk'],
              ['Sleep', '6.4h', '-0.3 vs last wk'],
              ['Stress', 'Low', 'steady'],
              ['Energy', '68', '+4 vs last wk'],
            ].map(([label, value, delta]) => (
              <div key={label} className="rounded-2xl border border-black/5 bg-white p-4">
                <p className="text-xs text-ink-muted">{label}</p>
                <p className="mt-1 text-xl font-semibold text-ink">{value}</p>
                <p className="mt-1 text-[11px] text-brand-500">{delta}</p>
              </div>
            ))}
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-[1.3fr_1fr]">
            <div className="rounded-2xl border border-black/5 bg-white p-5">
              <div className="flex items-end justify-between">
                <p className="text-xs text-ink-muted">Wellbeing score</p>
                <span className="rounded-full bg-brand-500/10 px-2.5 py-0.5 text-[11px] font-medium text-brand-500">
                  Trending up
                </span>
              </div>
              <AnimatedBars
                className="mt-4 flex h-28 gap-2.5"
                values={bars}
                labels={days}
                barClassName="w-full rounded-full bg-gradient-to-t from-brand-500 to-brand-400"
              />
            </div>

            <div className="rounded-2xl border border-black/5 bg-white p-5">
              <p className="text-xs text-ink-muted">AI observation</p>
              <p className="mt-2 text-[13px] leading-relaxed text-[#374151]">
                Sleep has dipped slightly this week. Consider an earlier wind-down — nothing urgent.
              </p>
              <span className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-medium text-brand-500">
                Non-clinical · Gemini-assisted
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="absolute -right-3 bottom-[-28px] hidden w-56 rounded-2xl border border-black/5 bg-brand-900 p-4 text-white shadow-xl sm:block sm:-right-10">
        <p className="text-[11px] uppercase tracking-wide text-white/60">Admin view</p>
        <p className="mt-1 text-2xl font-semibold">Aggregated only</p>
        <p className="mt-1 text-[11px] text-white/60">Min. group size enforced</p>
      </div>
    </div>
  );
}
