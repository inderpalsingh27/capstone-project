import Reveal from '@/components/motion/Reveal';

const points = [
  ['Voluntary, not mandated', 'Personnel choose when and what to share.'],
  ['Pattern, not punishment', 'Insights never feed promotion or discipline decisions.'],
  ['Aggregated, not individual', 'Admins see organisational trends, with minimum group-size thresholds.'],
];

export default function Problem() {
  return (
    <section id="problem" className="mx-auto max-w-6xl px-6 py-24">
      <div className="grid gap-14 md:grid-cols-2 md:items-center">
        <Reveal>
          <span className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-white px-3 py-1 text-xs font-semibold uppercase tracking-wide text-brand-500">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />
            The problem
          </span>
          <h2 className="mt-4 font-display text-3xl font-semibold leading-tight tracking-[-0.015em] text-ink sm:text-[40px]">
            Gradual change is easy to miss, <span className="italic text-brand-500">until it isn&apos;t</span>.
          </h2>
          <p className="mt-5 max-w-md leading-relaxed text-ink-muted">
            Stress, fatigue, sleep and mood changes in demanding, irregular work environments
            often build up gradually and go unnoticed by conventional administrative processes.
            By the time it&apos;s visible, it&apos;s often already a crisis.
          </p>
        </Reveal>

        <Reveal delay={120}>
          <div className="rounded-[28px] border border-black/5 bg-white p-8 shadow-[0_20px_60px_-25px_rgba(16,40,30,0.2)]">
            <ul className="space-y-6">
              {points.map(([title, desc]) => (
                <li key={title} className="flex gap-4">
                  <span className="mt-0.5 flex h-7 w-7 flex-none items-center justify-center rounded-full bg-brand-500/10 text-xs font-bold text-brand-500">
                    ✓
                  </span>
                  <div>
                    <p className="font-semibold text-ink">{title}</p>
                    <p className="mt-0.5 text-sm leading-relaxed text-ink-secondary">{desc}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
