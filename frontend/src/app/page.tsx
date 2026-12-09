'use client';

import { useState } from 'react';
import AppShell from '@/components/app/AppShell';
import ScreenTransition from '@/components/app/ScreenTransition';
import Login from '@/components/app/screens/Login';
import CheckIn from '@/components/app/screens/CheckIn';
import Dashboard from '@/components/app/screens/Dashboard';
import Assistant from '@/components/app/screens/Assistant';
import Resources from '@/components/app/screens/Resources';
import AdminOverview from '@/components/app/screens/AdminOverview';
import AdminInitiatives from '@/components/app/screens/AdminInitiatives';
import AdminReports from '@/components/app/screens/AdminReports';
import type { Role, Screen } from '@/components/app/nav';
import {
  generateHistory,
  analyzeEntry,
  composite,
  type AssessmentEntry,
  type Metric,
  type FollowUpDetail,
  type VoiceTone,
} from '@/lib/mockData';

export default function Home() {
  const [authed, setAuthed] = useState(false);
  const [role, setRole] = useState<Role>('personnel');
  const [name, setName] = useState('J. Alvarez');
  const [screen, setScreen] = useState<Screen>('dashboard');
  const [history, setHistory] = useState<AssessmentEntry[]>(() => generateHistory(70));
  const [lastAnalysis, setLastAnalysis] = useState<{ summary: string; tags: string[] } | null>(null);

  function handleLogin(selectedRole: Role, selectedName: string) {
    setRole(selectedRole);
    setName(selectedName);
    setScreen(selectedRole === 'personnel' ? 'dashboard' : 'admin-overview');
    setAuthed(true);
  }

  function handleSwitchRole() {
    const next: Role = role === 'personnel' ? 'admin' : 'personnel';
    setRole(next);
    setScreen(next === 'personnel' ? 'dashboard' : 'admin-overview');
  }

  function handleCheckInComplete({
    scores,
    details,
    voiceTone,
  }: {
    scores: Record<Metric, number>;
    details: Partial<Record<Metric, FollowUpDetail>>;
    voiceTone: VoiceTone | null;
  }) {
    const today = new Date();
    const entry: AssessmentEntry = {
      id: `entry-${Date.now()}`,
      date: today.toISOString().slice(0, 10),
      label: 'Today',
      scores,
      wellbeing: composite(scores),
    };
    setHistory((h) => [...h, entry]);
    setLastAnalysis(analyzeEntry(entry, details, voiceTone));
    setScreen('dashboard');
  }

  if (!authed) {
    return <Login onContinue={handleLogin} />;
  }

  function renderScreen() {
    switch (screen) {
      case 'dashboard':
        return <Dashboard history={history} lastAnalysis={lastAnalysis} onNavigate={setScreen} name={name} />;
      case 'checkin':
        return <CheckIn onComplete={handleCheckInComplete} />;
      case 'assistant':
        return <Assistant />;
      case 'resources':
        return <Resources />;
      case 'admin-overview':
        return <AdminOverview />;
      case 'admin-initiatives':
        return <AdminInitiatives />;
      case 'admin-reports':
        return <AdminReports />;
      default:
        return null;
    }
  }

  return (
    <AppShell
      role={role}
      screen={screen}
      name={name}
      onNavigate={setScreen}
      onSwitchRole={handleSwitchRole}
      onSignOut={() => setAuthed(false)}
    >
      <ScreenTransition key={screen}>{renderScreen()}</ScreenTransition>
    </AppShell>
  );
}
