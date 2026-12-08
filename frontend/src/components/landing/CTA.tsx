import RadialCloud from './RadialCloud';
import Reveal from '@/components/motion/Reveal';

export default function CTA() {
  return (
    <section className="relative overflow-hidden border-t border-black/5 bg-white py-28">
      <RadialCloud />
      <Reveal className="mx-auto max-w-2xl px-6 text-center">
        <h2 className="font-display text-3xl font-semibold tracking-[-0.015em] text-ink sm:text-[44px]">
          A capstone project built around <span className="italic text-brand-500">trust</span>.
        </h2>
        <p className="mx-auto mt-5 max-w-lg text-base leading-relaxed text-ink-muted">
          The rest of the platform — assessments, dashboards and the AI assistant — is under
          active development. This landing page is step one.
        </p>
        <a
          href="#top"
          className="mt-9 inline-block rounded-[10px] bg-brand-500 px-7 py-3.5 text-sm font-medium text-white shadow-lg shadow-brand-500/25 transition hover:-translate-y-0.5 hover:bg-brand-600"
        >
          Back to top
        </a>
      </Reveal>
    </section>
  );
}
