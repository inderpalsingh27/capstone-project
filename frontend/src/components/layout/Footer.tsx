const columns = [
  {
    title: 'Sections',
    links: [
      { label: 'The problem', href: '#problem' },
      { label: 'Features', href: '#features' },
      { label: 'How it works', href: '#how-it-works' },
      { label: 'Privacy', href: '#privacy' },
    ],
  },
  {
    title: 'Project',
    links: [
      { label: 'About the capstone', href: '#top' },
      { label: 'Scope & limitations', href: '#top' },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-black/5 bg-[#F3F8F5] pt-16">
      <svg
        className="pointer-events-none absolute inset-x-0 bottom-0 h-40 w-full text-brand-500/10"
        viewBox="0 0 1440 200"
        preserveAspectRatio="none"
        fill="currentColor"
      >
        <path d="M0 120 C 180 60, 360 180, 540 110 C 720 40, 900 160, 1080 100 C 1260 40, 1350 90, 1440 70 L1440 200 L0 200 Z" />
      </svg>
      <svg
        className="pointer-events-none absolute inset-x-0 bottom-0 h-28 w-full text-brand-500/15"
        viewBox="0 0 1440 160"
        preserveAspectRatio="none"
        fill="currentColor"
      >
        <path d="M0 100 C 200 140, 380 60, 600 100 C 820 140, 1020 60, 1260 110 C 1340 125, 1400 110, 1440 100 L1440 160 L0 160 Z" />
      </svg>

      <div className="relative mx-auto max-w-6xl px-6">
        <div className="flex flex-col gap-10 border-b border-black/5 pb-12 sm:flex-row sm:items-start sm:justify-between">
          <div className="max-w-xs">
            <a href="#top" className="flex items-center gap-2.5 font-display font-semibold text-ink">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-500 text-sm font-bold text-white">
                W
              </span>
              Welfare Monitor
            </a>
            <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
              A voluntary, privacy-conscious wellness platform for uniformed-force environments.
              Academic capstone prototype.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-10 sm:flex sm:gap-16">
            {columns.map((col) => (
              <div key={col.title}>
                <p className="text-sm font-semibold text-ink">{col.title}</p>
                <ul className="mt-4 space-y-2.5 text-sm text-ink-secondary">
                  {col.links.map((l) => (
                    <li key={l.label}>
                      <a href={l.href} className="transition hover:text-ink">
                        {l.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-3 py-8 text-sm text-ink-secondary sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Welfare Monitor — Academic Capstone Project.</p>
          <p>Prototype only · Synthetic data · Not a clinical tool</p>
        </div>
      </div>
    </footer>
  );
}
