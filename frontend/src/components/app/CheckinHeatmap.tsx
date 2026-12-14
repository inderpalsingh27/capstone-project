'use client';

import { useRef, useState } from 'react';
import { localDay } from '@/lib/metrics';
import type { Assessment } from '@/lib/types';

const DAY_ROWS = ['Sun', 'Tue', 'Thu', 'Sat'];

function intensityClass(score: number | undefined) {
  if (score === undefined) return 'bg-black/[0.04]';
  if (score < 45) return 'bg-brand-500/20';
  if (score < 58) return 'bg-brand-500/40';
  if (score < 70) return 'bg-brand-500/65';
  if (score < 82) return 'bg-brand-500/85';
  return 'bg-brand-600';
}

function formatDate(iso: string) {
  const d = new Date(`${iso}T00:00:00`);
  return d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
}

type HoverInfo = { x: number; y: number; date: string; score?: number };

export default function CheckinHeatmap({ history, weeks = 10 }: { history: Pick<Assessment, 'date' | 'wellbeing'>[]; weeks?: number }) {
  const byDate = new Map(history.map((e) => [e.date, e.wellbeing]));
  const today = new Date();
  const totalDays = weeks * 7;
  const start = new Date(today);
  start.setDate(start.getDate() - totalDays + 1);
  const leadIn = start.getDay();

  const cells: { date: string; score?: number }[] = [];
  for (let i = 0; i < leadIn; i++) cells.push({ date: `pad-${i}` });
  for (let i = 0; i < totalDays; i++) {
    const d = new Date(start);
    d.setDate(d.getDate() + i);
    const iso = localDay(d);
    cells.push({ date: iso, score: byDate.get(iso) });
  }
  while (cells.length % 7 !== 0) cells.push({ date: `pad-end-${cells.length}` });

  const columns: { date: string; score?: number }[][] = [];
  for (let i = 0; i < cells.length; i += 7) columns.push(cells.slice(i, i + 7));

  const containerRef = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<HoverInfo | null>(null);

  function showTooltip(target: HTMLElement, cell: { date: string; score?: number }) {
    const container = containerRef.current;
    if (!container || cell.date.startsWith('pad')) return;
    const cellRect = target.getBoundingClientRect();
    const containerRect = container.getBoundingClientRect();
    setHover({
      x: cellRect.left - containerRect.left + cellRect.width / 2,
      y: cellRect.top - containerRect.top,
      date: cell.date,
      score: cell.score,
    });
  }

  return (
    <div ref={containerRef} className="relative flex items-start gap-3">
      <div className="flex flex-col justify-between py-[3px] text-[10px] text-ink-faint" style={{ height: 7 * 14 + 6 * 3 }}>
        {DAY_ROWS.map((d) => (
          <span key={d}>{d}</span>
        ))}
      </div>
      <div className="flex gap-[3px] overflow-x-auto">
        {columns.map((col, ci) => (
          <div key={ci} className="flex flex-col gap-[3px]">
            {col.map((cell, ri) => {
              const isReal = !cell.date.startsWith('pad');
              return (
                <div
                  key={ri}
                  tabIndex={isReal ? 0 : undefined}
                  role={isReal ? 'button' : undefined}
                  aria-label={isReal ? `${formatDate(cell.date)}: ${cell.score ?? 'no check-in'}` : undefined}
                  onMouseEnter={(e) => isReal && showTooltip(e.currentTarget, cell)}
                  onMouseLeave={() => setHover(null)}
                  onFocus={(e) => isReal && showTooltip(e.currentTarget, cell)}
                  onBlur={() => setHover(null)}
                  className={`h-[14px] w-[14px] rounded-[3px] outline-none transition-transform duration-100 ${intensityClass(
                    cell.score
                  )} ${isReal ? 'cursor-default hover:scale-125 focus-visible:scale-125 focus-visible:ring-2 focus-visible:ring-brand-500/50' : ''}`}
                />
              );
            })}
          </div>
        ))}
      </div>

      {hover && (
        <div
          className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-[calc(100%+9px)] whitespace-nowrap rounded-[10px] border border-black/[0.06] bg-white px-3 py-2 text-xs shadow-[0_8px_20px_-8px_rgba(16,24,40,0.25)]"
          style={{ left: hover.x, top: hover.y }}
        >
          <p className="font-semibold text-ink">{hover.score !== undefined ? hover.score : 'No check-in'}</p>
          <p className="text-[10px] text-ink-faint">{formatDate(hover.date)}</p>
        </div>
      )}
    </div>
  );
}
