'use client';

import { useEffect, useRef, useState } from 'react';
import { animate } from 'animejs';
import { IconDownload, IconCheck, IconSparkle } from '@/components/icons/LineIcons';

const FIELDS = ['Composite wellbeing trend', 'Non-clinical pattern flags', 'Initiative status summary'];

export default function AdminReports() {
  const [checked, setChecked] = useState<Record<string, boolean>>(
    FIELDS.reduce((a, f) => ({ ...a, [f]: true }), {}),
  );
  const [status, setStatus] = useState<'idle' | 'generating' | 'ready'>('idle');
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (status !== 'ready') return;
    const el = cardRef.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    animate(el, { opacity: [0, 1], translateY: [10, 0], duration: 400, ease: 'outQuad' });
  }, [status]);

  function generate() {
    setStatus('generating');
    setTimeout(() => setStatus('ready'), 1200);
  }

  return (
    <div className="max-w-xl rounded-[28px] border border-black/[0.06] bg-white p-7 shadow-[0_1px_2px_rgba(16,24,40,0.04),0_16px_40px_-20px_rgba(16,24,40,0.12)]">
      <h3 className="text-lg font-semibold text-ink">Quarterly wellbeing summary</h3>
      <p className="mt-1.5 text-sm text-ink-secondary">Aggregated only — minimum group size enforced before any figure appears.</p>

      <div className="mt-6 space-y-2.5">
        {FIELDS.map((f) => (
          <label key={f} className="flex items-center gap-2.5 text-sm text-ink-secondary">
            <input
              type="checkbox"
              checked={checked[f]}
              onChange={(e) => setChecked((c) => ({ ...c, [f]: e.target.checked }))}
              className="h-4 w-4 rounded border-black/20 text-brand-500 focus:ring-brand-500/30"
            />
            {f}
          </label>
        ))}
      </div>

      {status === 'idle' && (
        <button
          onClick={generate}
          className="mt-6 flex items-center gap-2 rounded-[12px] bg-brand-500 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-brand-600"
        >
          <IconDownload className="h-4 w-4" />
          Generate summary report
        </button>
      )}

      {status === 'generating' && (
        <div className="mt-6 flex items-center gap-2.5 text-sm text-ink-secondary">
          <IconSparkle className="h-4 w-4 animate-pulse text-brand-600" />
          Compiling aggregated figures…
        </div>
      )}

      {status === 'ready' && (
        <div ref={cardRef} className="mt-6 rounded-2xl border border-black/[0.06] bg-[#FBFBFA] p-4">
          <div className="flex items-center gap-2.5 text-sm font-medium text-ink">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-500/10 text-brand-600">
              <IconCheck className="h-3.5 w-3.5" />
            </span>
            Report ready — Q4-2026-wellbeing-summary
          </div>
          <p className="mt-2 text-xs leading-relaxed text-ink-faint">
            Prototype note: this demonstrates the export flow only. The production version generates a downloadable
            PDF/CSV from the aggregation service.
          </p>
        </div>
      )}
    </div>
  );
}
