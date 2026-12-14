export default function SuccessCheck({ className = 'h-12 w-12' }: { className?: string }) {
  return (
    <span className={`anim-pop flex items-center justify-center rounded-full bg-brand-500 text-white ${className}`}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" className="h-1/2 w-1/2" aria-hidden>
        <path className="anim-draw" d="M5 12.5l4.5 4.5L19 7.5" />
      </svg>
    </span>
  );
}
