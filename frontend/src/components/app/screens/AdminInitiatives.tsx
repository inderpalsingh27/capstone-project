'use client';

import { useState } from 'react';
import { INITIATIVES, type Initiative } from '@/lib/mockData';
import { IconMoon, IconUsers, IconScale, IconTrend } from '@/components/icons/LineIcons';

const STATUS_ORDER: Initiative['status'][] = ['draft', 'active', 'completed'];
const STATUS_STYLE: Record<Initiative['status'], string> = {
  active: 'bg-brand-500/10 text-brand-600',
  draft: 'bg-amber-500/10 text-amber-700',
  completed: 'bg-black/[0.05] text-ink-faint',
};

const INITIATIVE_ICON: Record<string, typeof IconMoon> = {
  i1: IconMoon,
  i2: IconUsers,
  i3: IconScale,
  i4: IconTrend,
};

export default function AdminInitiatives() {
  const [items, setItems] = useState<Initiative[]>(INITIATIVES);

  function cycleStatus(id: string) {
    setItems((list) =>
      list.map((i) => {
        if (i.id !== id) return i;
        const idx = STATUS_ORDER.indexOf(i.status);
        return { ...i, status: STATUS_ORDER[(idx + 1) % STATUS_ORDER.length] };
      }),
    );
  }

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-black/[0.06] bg-white p-5">
        <p className="text-sm text-ink-secondary">
          Click a status badge to move an initiative through its lifecycle — draft, active, completed.
        </p>
      </div>
      {items.map((i) => {
        const Icon = INITIATIVE_ICON[i.id] ?? IconMoon;
        return (
        <div
          key={i.id}
          className="flex flex-col gap-3 rounded-[20px] border border-black/[0.06] bg-white p-5 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex gap-3.5">
            <span className="flex h-10 w-10 flex-none items-center justify-center rounded-[12px] bg-brand-500/10 text-brand-600">
              <Icon className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-semibold text-ink">{i.title}</p>
              <p className="mt-0.5 text-xs leading-relaxed text-ink-secondary">{i.description}</p>
              <p className="mt-1 text-[11px] text-ink-faint">{i.audience}</p>
            </div>
          </div>
          <button
            onClick={() => cycleStatus(i.id)}
            className={`flex-none self-start rounded-full px-3 py-1.5 text-[11px] font-medium capitalize transition hover:opacity-80 sm:self-center ${STATUS_STYLE[i.status]}`}
          >
            {i.status}
          </button>
        </div>
        );
      })}
    </div>
  );
}
