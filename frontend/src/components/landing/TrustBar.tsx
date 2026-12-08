import Reveal from '@/components/motion/Reveal';

const chips = ['Voluntary', 'Non-clinical', 'Aggregated-only', 'Privacy by design', 'Academic prototype'];

export default function TrustBar() {
  return (
    <section className="border-y border-black/5 bg-white py-10">
      <Reveal className="mx-auto max-w-6xl px-6" y={12}>
        <p className="text-center text-sm text-ink-faint">Designed around a handful of non-negotiable principles.</p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {chips.map((chip) => (
            <span
              key={chip}
              className="rounded-full border border-black/10 bg-[#F9F9F9] px-4 py-2 text-sm font-medium text-ink-secondary"
            >
              {chip}
            </span>
          ))}
        </div>
      </Reveal>
    </section>
  );
}
