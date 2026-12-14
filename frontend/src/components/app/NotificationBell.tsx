'use client';

import { useState } from 'react';
import { api } from '@/lib/api';
import { useApi } from '@/lib/useApi';
import type { Notification } from '@/lib/types';

export default function NotificationBell() {
  const { data, reload } = useApi<{ notifications: Notification[] }>('/notifications');
  const [open, setOpen] = useState(false);
  const items = data?.notifications ?? [];
  const unread = items.filter((n) => !n.read).length;

  async function markRead(n: Notification) {
    if (n.read) return;
    await api(`/notifications/${n.id}/read`, 'PATCH').catch(() => {});
    reload();
  }

  return (
    <div className="relative">
      <button
        onClick={() => {
          if (!open) reload();
          setOpen(!open);
        }}
        aria-label={`Notifications, ${unread} unread`}
        aria-expanded={open}
        className="relative flex h-10 w-10 items-center justify-center rounded-full text-ink-secondary transition hover:bg-black/[0.04]"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-5 w-5" aria-hidden>
          <path d="M6 9a6 6 0 1 1 12 0c0 6 2 7 2 7H4s2-1 2-7M10 20a2 2 0 0 0 4 0" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        {unread > 0 && <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-brand-500" />}
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="anim-pop origin-top-right fixed inset-x-4 top-16 z-20 max-h-80 overflow-y-auto rounded-2xl border border-black/[0.06] bg-white p-1.5 shadow-[0_8px_24px_-8px_rgba(16,24,40,0.18)] sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:w-72">
            {items.length === 0 && <p className="px-3 py-4 text-sm text-ink-faint">No notifications.</p>}
            {items.map((n) => (
              <button
                key={n.id}
                onClick={() => markRead(n)}
                className={`block w-full rounded-xl px-3 py-2.5 text-left text-sm hover:bg-black/[0.03] ${n.read ? 'text-ink-faint' : 'font-medium text-ink'}`}
              >
                {n.message}
                <span className="block text-[11px] font-normal text-ink-faint">{new Date(n.createdAt).toLocaleDateString()}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
