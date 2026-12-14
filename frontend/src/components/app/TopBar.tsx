'use client';

import { useState } from 'react';
import NotificationBell from './NotificationBell';
import { SCREEN_TITLES, type Role, type Screen } from './nav';
import { IconChevronDown, IconLogout, IconUser } from '@/components/icons/LineIcons';

export default function TopBar({
  role,
  screen,
  name,
  onProfile,
  onSignOut,
}: {
  role: Role;
  screen: Screen;
  name: string;
  onProfile: () => void;
  onSignOut: () => void;
}) {
  const [open, setOpen] = useState(false);
  const { title, subtitle } = SCREEN_TITLES[screen];

  return (
    <header className="sticky top-0 z-20 flex items-center justify-between border-b border-black/[0.06] bg-white/90 px-5 py-4 backdrop-blur-md sm:px-8">
      <div>
        <h1 className="text-lg font-semibold text-ink">{title}</h1>
        <p className="text-xs text-ink-secondary">{subtitle}</p>
      </div>

      <div className="flex items-center gap-2">
      <NotificationBell />
      <div className="relative">
        <button
          aria-label="Account menu"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="flex items-center gap-2 rounded-full border border-black/[0.08] bg-white py-1.5 pl-1.5 pr-3 text-sm transition hover:border-black/[0.14]"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-500/10 text-xs font-semibold text-brand-600">
            {name.charAt(0)}
          </span>
          <span className="hidden text-ink-secondary sm:inline">{name}</span>
          <IconChevronDown className="h-3.5 w-3.5 text-ink-faint" />
        </button>

        {open && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
            <div className="anim-pop absolute right-0 z-20 mt-2 w-64 origin-top-right rounded-2xl border border-black/[0.06] bg-white p-1.5 shadow-[0_8px_24px_-8px_rgba(16,24,40,0.18)]">
              <div className="px-3 py-2.5">
                <p className="text-sm font-medium text-ink">{name}</p>
                <p className="text-xs text-ink-faint">{role === 'personnel' ? 'Personnel' : 'Welfare Administrator'}</p>
              </div>
              <div className="h-px bg-black/[0.06]" />
              <button
                onClick={() => {
                  onProfile();
                  setOpen(false);
                }}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm text-ink-secondary transition hover:bg-black/[0.03]"
              >
                <IconUser className="h-4 w-4" />
                Profile & privacy
              </button>
              <button
                onClick={() => {
                  onSignOut();
                  setOpen(false);
                }}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm text-ink-secondary transition hover:bg-black/[0.03]"
              >
                <IconLogout className="h-4 w-4" />
                Sign out
              </button>
            </div>
          </>
        )}
      </div>
      </div>
    </header>
  );
}
