export type Metric =
  | 'stress'
  | 'sleep'
  | 'fatigue'
  | 'mood'
  | 'energy'
  | 'workload'
  | 'focus'
  | 'social'
  | 'physical';

export const METRICS: { key: Metric; label: string; helper: string; invert?: boolean }[] = [
  { key: 'stress', label: 'Stress', helper: 'How pressured do you feel right now?', invert: true },
  { key: 'sleep', label: 'Sleep', helper: 'How rested do you feel today?' },
  { key: 'fatigue', label: 'Fatigue', helper: 'How physically worn down are you?', invert: true },
  { key: 'mood', label: 'Mood', helper: 'How would you describe your mood?' },
  { key: 'energy', label: 'Energy', helper: 'How much energy do you have?' },
  { key: 'workload', label: 'Workload', helper: 'How manageable does your workload feel?' },
  { key: 'focus', label: 'Focus', helper: 'How well could you concentrate today?' },
  { key: 'social', label: 'Social connection', helper: 'How connected did you feel to others?' },
  { key: 'physical', label: 'Physical tension', helper: 'Any aches, strain, or tension today?', invert: true },
];

export const FOLLOW_UP_REASONS = ['Workload', 'Sleep', 'Personal', 'Health', 'Team', 'Other'];

/** Calendar day in the user's own time zone (toISOString would give the UTC day). */
export function localDay(d: Date = new Date()) {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function dayLabel(iso: string) {
  const d = new Date(`${iso}T00:00:00`);
  return `${d.toLocaleDateString('en-GB', { weekday: 'short' })} ${d.getDate()}`;
}

/** Consecutive days with a check-in, ending today or yesterday. */
export function streakLength(dates: string[]) {
  const have = new Set(dates);
  const cursor = new Date();
  if (!have.has(localDay(cursor))) cursor.setDate(cursor.getDate() - 1);
  let n = 0;
  while (have.has(localDay(cursor))) {
    n += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return n;
}
