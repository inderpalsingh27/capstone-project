import Reveal from '@/components/motion/Reveal';
import AnimatedBars from '@/components/motion/AnimatedBars';

const personnelFeatures = [
  'Secure login, profile and consent',
  'Voluntary wellness assessment: stress, sleep, fatigue, mood, energy, workload',
  'Assessment history and trend charts',
  'Gemini-powered, non-clinical observations',
  'AI wellness assistant',
  'Welfare resources and initiatives',
];

const adminFeatures = [
  'Aggregated, privacy-conscious dashboard with time filters',
  'Non-clinical pattern flags',
  'Welfare initiative management',
  'Summary report export',
];

function FeatureCard({
  title,
  subtitle,
  items,
}: {
  title: string;
  subtitle: string;
  items: string[];
}) {
  return (
    <div className="rounded-[28px] border border-black/5 bg-white p-8 shadow-sm">
      <span className="inline-block rounded-full bg-brand-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-brand-500">
        {subtitle}
      </span>
      <h3 className="mt-4 text-xl font-semibold text-ink">{title}</h3>
      <ul className="mt-5 space-y-3">
        {items.map((item) => (
          <li key={item} className="flex gap-3 text-sm leading-relaxed text-ink-secondary">
            <span className="mt-2 h-1.5 w-1.5 flex-none rounded-full bg-brand-500" />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

function AssistantTile() {
  return (
    <div className="rounded-[28px] border border-black/5 bg-white p-7 shadow-sm">
      <h3 className="text-lg font-semibold text-ink">AI wellness assistant</h3>
      <p className="mt-1.5 text-sm text-ink-secondary">Ask questions, get grounded, non-clinical guidance.</p>
      <div className="mt-5 space-y-2.5">
        <div className="ml-auto max-w-[75%] rounded-2xl rounded-br-sm bg-brand-500 px-4 py-2.5 text-xs text-white">
          I&apos;ve been sleeping badly this week.
        </div>
        <div className="max-w-[80%] rounded-2xl rounded-bl-sm border border-black/5 bg-[#F9F9F9] px-4 py-2.5 text-xs text-[#374151]">
          That shows up in your trend too. A few small wind-down habits can help — want some
          suggestions?
        </div>
      </div>
    </div>
  );
}

function AnalyticsTile() {
  const values = [30, 55, 40, 70, 48];
  return (
    <div className="rounded-[28px] border border-black/5 bg-white p-7 shadow-sm">
      <h3 className="text-lg font-semibold text-ink">Organisational analytics</h3>
      <p className="mt-1.5 text-sm text-ink-secondary">Aggregated trends, never individual scores.</p>
      <AnimatedBars
        className="mt-6 flex h-24 gap-2"
        values={values}
        wrapperClassName="flex h-full flex-1 flex-col justify-end"
        barClassName="w-full rounded-full bg-gradient-to-t from-brand-500 to-brand-400"
      />
      <p className="mt-3 text-[11px] text-ink-faint">Minimum group-size threshold enforced before display.</p>
    </div>
  );
}

export default function Features() {
  return (
    <section id="features" className="border-t border-black/5 bg-[#FBFBFA] py-24">
      <div className="mx-auto max-w-6xl px-6">
        <Reveal className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-white px-3 py-1 text-xs font-semibold uppercase tracking-wide text-brand-500">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />
            Built for two kinds of users
          </span>
          <h2 className="mt-4 font-display text-3xl font-semibold tracking-[-0.015em] text-ink sm:text-[40px]">
            One platform, two very <span className="italic text-brand-500">different</span> needs.
          </h2>
        </Reveal>

        <div className="mt-14 grid gap-6 md:grid-cols-2">
          <Reveal>
            <FeatureCard title="Personnel" subtitle="Everyday use" items={personnelFeatures} />
          </Reveal>
          <Reveal delay={100}>
            <FeatureCard title="Welfare Administrator" subtitle="Organisational view" items={adminFeatures} />
          </Reveal>
        </div>

        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <Reveal>
            <AssistantTile />
          </Reveal>
          <Reveal delay={100}>
            <AnalyticsTile />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
