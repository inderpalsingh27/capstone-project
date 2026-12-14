'use client';

import { useState } from 'react';
import { download, errorMessage } from '@/lib/api';
import { IconDownload, IconSparkle } from '@/components/icons/LineIcons';
import { CARD, ErrorNote, PRIMARY, SECONDARY } from '@/components/app/Status';

const SECTIONS = [
  { key: 'trend', label: 'Composite wellbeing trend' },
  { key: 'flags', label: 'Non-clinical pattern flags' },
  { key: 'initiatives', label: 'Initiative status summary' },
];

export default function AdminReports() {
  const [checked, setChecked] = useState<Record<string, boolean>>({ trend: true, flags: true, initiatives: true });
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const selected = SECTIONS.filter((s) => checked[s.key]).map((s) => s.key);

  async function generate(format: 'pdf' | 'csv') {
    setBusy(true);
    setError(null);
    setDone(null);
    const filename = `wellbeing-summary-${new Date().toISOString().slice(0, 10)}.${format}`;
    try {
      await download(`/admin/reports?format=${format}&sections=${selected.join(',')}`, filename);
      setDone(filename);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={`max-w-xl ${CARD}`}>
      <h3 className="text-lg font-semibold text-ink">Quarterly wellbeing summary</h3>
      <p className="mt-1.5 text-sm text-ink-secondary">Aggregated only — minimum group size enforced before any figure appears.</p>

      <div className="mt-6 space-y-2.5">
        {SECTIONS.map((s) => (
          <label key={s.key} className="flex items-center gap-2.5 text-sm text-ink-secondary">
            <input
              type="checkbox"
              checked={checked[s.key]}
              onChange={(e) => setChecked((c) => ({ ...c, [s.key]: e.target.checked }))}
              className="h-4 w-4 rounded border-black/20 accent-brand-500"
            />
            {s.label}
          </label>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap gap-2.5">
        <button onClick={() => generate('pdf')} disabled={busy || !selected.length} className={`flex items-center gap-2 ${PRIMARY}`}>
          <IconDownload className="h-4 w-4" />
          Download PDF
        </button>
        <button onClick={() => generate('csv')} disabled={busy || !selected.length} className={SECONDARY}>
          Download CSV
        </button>
      </div>

      <div className="mt-4" aria-live="polite">
        {busy && (
          <p className="flex items-center gap-2.5 text-sm text-ink-secondary">
            <IconSparkle className="h-4 w-4 animate-pulse text-brand-600" />
            Compiling aggregated figures…
          </p>
        )}
        {done && <p className="text-sm text-ink-secondary">Downloaded {done}</p>}
        {error && <ErrorNote message={error} />}
      </div>
    </div>
  );
}
