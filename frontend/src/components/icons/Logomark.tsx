export default function Logomark({ className = 'h-9 w-9' }: { className?: string }) {
  return (
    <span className={`flex flex-none items-center justify-center rounded-[11px] bg-brand-500 ${className}`}>
      <svg viewBox="0 0 24 24" className="h-[56%] w-[56%]" fill="none">
        <path
          d="M2 13h3l1.8-4.5L9.5 16l2.3-9L13.5 13H22"
          stroke="white"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}
