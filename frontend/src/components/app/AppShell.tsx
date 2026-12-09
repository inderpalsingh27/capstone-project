'use client';

import { useEffect, useState } from 'react';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import MobileTabBar from './MobileTabBar';
import type { Role, Screen } from './nav';

const SIDEBAR_COLLAPSED_KEY = 'welfare-monitor:sidebar-collapsed';

export default function AppShell({
  role,
  screen,
  name,
  onNavigate,
  onSwitchRole,
  onSignOut,
  children,
}: {
  role: Role;
  screen: Screen;
  name: string;
  onNavigate: (s: Screen) => void;
  onSwitchRole: () => void;
  onSignOut: () => void;
  children: React.ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    const stored = window.localStorage.getItem(SIDEBAR_COLLAPSED_KEY);
    if (stored === '1') setCollapsed(true);
  }, []);

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev;
      window.localStorage.setItem(SIDEBAR_COLLAPSED_KEY, next ? '1' : '0');
      return next;
    });
  };

  return (
    <div className="flex min-h-screen bg-[#F9F9F9]">
      <Sidebar role={role} screen={screen} onNavigate={onNavigate} collapsed={collapsed} onToggleCollapsed={toggleCollapsed} />
      <div className="flex min-h-screen flex-1 flex-col">
        <TopBar role={role} screen={screen} name={name} onSwitchRole={onSwitchRole} onSignOut={onSignOut} />
        <main className="flex-1 px-5 pb-24 pt-6 sm:px-8 sm:pb-10">
          <div className="mx-auto max-w-5xl">{children}</div>
        </main>
      </div>
      <MobileTabBar role={role} screen={screen} onNavigate={onNavigate} />
    </div>
  );
}
