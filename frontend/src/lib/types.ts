import type { Metric } from './metrics';

export type ApiRole = 'personnel' | 'welfare_admin';

export type User = {
  id: string;
  name: string;
  email: string;
  role: ApiRole;
  unitId: number | null;
  unitName: string | null;
  consentAt: string | null;
  remindersEnabled: boolean;
};

export type Unit = { id: number; name: string };
export type Analysis = { summary: string; tags: string[]; crisis: boolean };
export type FollowUpDetail = { reasons: string[]; note: string };
export type VoiceTone = { label: string | null; note: string; crisis: boolean };

export type CheckInPayload = {
  date: string;
  scores: Record<Metric, number>;
  details: Partial<Record<Metric, FollowUpDetail>>;
  voiceTone: string | null;
};

export type Assessment = CheckInPayload & { id: string; wellbeing: number; analysis: Analysis | null };

export type Initiative = {
  id: string;
  title: string;
  description: string;
  status: 'active' | 'draft' | 'completed';
  audience: string;
  unitId: number | null;
  interested?: boolean;
  interestCount?: number;
};

export type Notification = { id: string; type: string; message: string; read: boolean; createdAt: string };
export type TrendPoint = { label: string; value: number; groupSize: number };
export type Overview = {
  participating: number | null;
  orgScore: number | null;
  minGroupSize: number;
  trend: TrendPoint[];
};
export type PatternFlag = {
  id: string;
  unit: string;
  groupSize: number;
  metric: string;
  direction: 'up' | 'down';
  note: string;
};
export type ChatMessage = { role: 'user' | 'assistant'; content: string };
