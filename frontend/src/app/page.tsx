'use client';

import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import Splash from '@/components/motion/Splash';
import WelcomeOverlay from '@/components/motion/WelcomeOverlay';
import AppShell from '@/components/app/AppShell';
import ScreenTransition from '@/components/app/ScreenTransition';
import Login from '@/components/app/screens/Login';
import CheckIn from '@/components/app/screens/CheckIn';
import Dashboard from '@/components/app/screens/Dashboard';
import Assistant from '@/components/app/screens/Assistant';
import Resources from '@/components/app/screens/Resources';
import Profile from '@/components/app/screens/Profile';
import AdminOverview from '@/components/app/screens/AdminOverview';
import AdminInitiatives from '@/components/app/screens/AdminInitiatives';
import AdminReports from '@/components/app/screens/AdminReports';
import type { Role, Screen } from '@/components/app/nav';
import { api, getToken, setToken, setUnauthorizedHandler } from '@/lib/api';
import type { User } from '@/lib/types';

const IDLE_LIMIT_MS = 30 * 60_000;
// Long enough for the loader to read as intentional instead of a flash.
const MIN_SPLASH_MS = 900;

const home = (user: User): Screen => (user.role === 'personnel' ? 'dashboard' : 'admin-overview');

export default function Home() {
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [screen, setScreen] = useState<Screen>('dashboard');
  const [welcome, setWelcome] = useState<string | null>(null);
  const [splashDone, setSplashDone] = useState(false);
  const closeWelcome = useCallback(() => setWelcome(null), []);

  function signIn(next: User) {
    setUser(next);
    setScreen(home(next));
  }

  // Restore the session after a page reload.
  useEffect(() => {
    const timer = setTimeout(() => setSplashDone(true), MIN_SPLASH_MS);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => setUser(null));
    if (!getToken()) {
      setReady(true);
      return;
    }
    api<{ user: User }>('/users/me')
      .then(({ user: me }) => signIn(me))
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  // Sign out after 30 minutes without input, for shared devices.
  useEffect(() => {
    if (!user) return;
    let last = Date.now();
    const touch = () => (last = Date.now());
    const events = ['pointerdown', 'keydown', 'scroll'] as const;
    events.forEach((e) => window.addEventListener(e, touch, { passive: true }));
    const timer = setInterval(() => {
      if (Date.now() - last > IDLE_LIMIT_MS) signOut();
    }, 30_000);
    return () => {
      clearInterval(timer);
      events.forEach((e) => window.removeEventListener(e, touch));
    };
    // signOut only uses stable setters.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  function forget() {
    setToken(null);
    setUser(null);
  }

  async function signOut() {
    await api('/auth/logout', 'POST').catch(() => {});
    forget();
  }

  const booting = !ready || !splashDone;
  const role: Role = user?.role === 'welfare_admin' ? 'admin' : 'personnel';

  function renderScreen(current: User) {
    switch (screen) {
      case 'dashboard':
        return <Dashboard onNavigate={setScreen} name={current.name} />;
      case 'checkin':
        return <CheckIn onDone={() => setScreen('dashboard')} />;
      case 'assistant':
        return <Assistant />;
      case 'resources':
        return <Resources />;
      case 'profile':
        return <Profile user={current} onChange={setUser} onDeleted={forget} />;
      case 'admin-overview':
        return <AdminOverview />;
      case 'admin-initiatives':
        return <AdminInitiatives />;
      case 'admin-reports':
        return <AdminReports />;
    }
  }

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>{booting && <Splash />}</AnimatePresence>
      <AnimatePresence>{welcome && <WelcomeOverlay name={welcome} onDone={closeWelcome} />}</AnimatePresence>

      {!booting && !user && (
        <Login
          onSignedIn={(next) => {
            setWelcome(next.name);
            signIn(next);
          }}
        />
      )}
      {!booting && user && (
        <AppShell role={role} screen={screen} name={user.name} onNavigate={setScreen} onSignOut={signOut}>
          <ScreenTransition key={screen}>{renderScreen(user)}</ScreenTransition>
        </AppShell>
      )}
    </MotionConfig>
  );
}
