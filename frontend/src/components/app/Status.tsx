import HeartbeatLoader from '@/components/motion/HeartbeatLoader';

export const CARD =
  'rounded-[24px] border border-black/[0.06] bg-white p-6 shadow-[0_1px_2px_rgba(16,24,40,0.04),0_16px_40px_-20px_rgba(16,24,40,0.12)]';
export const INPUT =
  'w-full rounded-[12px] border border-black/[0.08] bg-[#FBFBFA] px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-brand-500/50 focus:bg-white focus:ring-2 focus:ring-brand-500/15';
export const PRIMARY =
  'rounded-[12px] bg-brand-500 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-40';
export const SECONDARY =
  'rounded-[12px] border border-black/[0.1] px-4 py-2.5 text-sm font-medium text-ink-secondary transition hover:border-black/20 disabled:cursor-not-allowed disabled:opacity-40';

// Skeletons appear at once; the heartbeat fades in only if the wait is noticeable.
export function Loading({ label = 'Loading your data…' }: { label?: string }) {
  return (
    <div className="relative">
      <div aria-hidden className="anim-fade space-y-5">
        <div className="skeleton h-40 rounded-[28px]" />
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="skeleton h-28 rounded-2xl" />
          <div className="skeleton h-28 rounded-2xl" />
          <div className="skeleton h-28 rounded-2xl" />
        </div>
        <div className="skeleton h-56 rounded-[28px]" />
      </div>
      <div className="anim-fade absolute inset-x-0 top-24 flex justify-center [animation-delay:200ms]">
        <div className="rounded-[28px] bg-white/90 px-8 py-6 shadow-[0_20px_50px_-24px_rgba(16,24,40,0.35)] backdrop-blur">
          <HeartbeatLoader messages={[label]} />
        </div>
      </div>
    </div>
  );
}

export function ErrorNote({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="anim-pop flex flex-wrap items-center gap-3 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
      <span>{message}</span>
      {onRetry && (
        <button onClick={onRetry} className="font-semibold underline">
          Try again
        </button>
      )}
    </div>
  );
}
