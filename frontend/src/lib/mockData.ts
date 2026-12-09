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

export type FollowUpDetail = { reasons: string[]; note: string };

export type VoiceTone = { label: string; tags: string[]; note: string };

const VOICE_TONES: VoiceTone[] = [
  { label: 'Calm and steady', tags: ['Calm'], note: 'Your tone came through even and unhurried.' },
  { label: 'A little tense', tags: ['Tense'], note: 'Some tension came through in your pacing and pitch.' },
  { label: 'Tired', tags: ['Tired'], note: 'Your voice had a flatter, more fatigued quality today.' },
  { label: 'Upbeat', tags: ['Upbeat'], note: 'Your tone came through warm and energetic.' },
];

// Non-clinical, illustrative only: this prototype has no audio pipeline or LLM call.
// A real build would send the clip to a provider for tone/sentiment inference.
export function analyzeVoiceTone(): VoiceTone {
  return VOICE_TONES[Math.floor(Math.random() * VOICE_TONES.length)];
}

export type AssessmentEntry = {
  id: string;
  date: string; // ISO day
  label: string; // short day label, e.g. "Mon 3"
  scores: Record<Metric, number>; // 1-5 each
  wellbeing: number; // 0-100 composite
};

function seedRandom(seed: number) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

export function composite(scores: Record<Metric, number>) {
  const normalized = METRICS.map(({ key, invert }) => {
    const v = scores[key];
    return invert ? 6 - v : v;
  });
  const avg = normalized.reduce((a, b) => a + b, 0) / normalized.length;
  return Math.round(((avg - 1) / 4) * 100);
}

const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function generateHistory(days = 14): AssessmentEntry[] {
  const rand = seedRandom(42);
  const entries: AssessmentEntry[] = [];
  const today = new Date();

  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const trendBoost = (days - i) / days;

    const scores = METRICS.reduce((acc, { key, invert }) => {
      const base = invert ? 3 - trendBoost * 0.6 : 2.6 + trendBoost * 1.1;
      const noisy = base + (rand() - 0.5) * 1.6;
      acc[key] = Math.min(5, Math.max(1, Math.round(noisy)));
      return acc;
    }, {} as Record<Metric, number>);

    entries.push({
      id: `entry-${i}`,
      date: d.toISOString().slice(0, 10),
      label: `${DAY_LABELS[d.getDay()]} ${d.getDate()}`,
      scores,
      wellbeing: composite(scores),
    });
  }
  return entries;
}

export function analyzeEntry(
  entry: AssessmentEntry,
  details?: Partial<Record<Metric, FollowUpDetail>>,
  voiceTone?: VoiceTone | null,
): { summary: string; tags: string[] } {
  const low = METRICS.filter(({ key, invert }) => (invert ? entry.scores[key] >= 4 : entry.scores[key] <= 2));

  if (low.length === 0) {
    let summary =
      "Everything you've shared today is in a steady, healthy range. No patterns here suggest any action is needed — keep doing what's working.";
    const tags = ['Steady', 'Non-clinical'];
    if (voiceTone) {
      summary += ` Your voice note came across as ${voiceTone.label.toLowerCase()}.`;
      tags.push(...voiceTone.tags);
    }
    return { summary, tags };
  }

  const names = low.map((m) => m.label.toLowerCase()).join(' and ');
  const reasonTags = Array.from(new Set(low.flatMap((m) => details?.[m.key]?.reasons ?? [])));
  const notes = low
    .map((m) => details?.[m.key]?.note)
    .filter((n): n is string => !!n && n.trim().length > 0);

  let summary = `Your ${names} ${low.length > 1 ? 'readings stand' : 'reading stands'} out a little today. This is a plain-language observation, not a diagnosis — a short wind-down routine or an earlier night tonight may help. If this continues for a few days, consider a welfare resource below.`;
  if (reasonTags.length > 0) {
    summary += ` You flagged ${reasonTags.join(', ').toLowerCase()} as a contributing factor — that context has been noted.`;
  }
  if (notes.length > 0) {
    summary += ` You also shared: "${notes[0]}"`;
  }
  if (voiceTone) {
    summary += ` ${voiceTone.note}`;
  }

  return {
    summary,
    tags: [...low.map((m) => m.label), ...reasonTags, ...(voiceTone?.tags ?? [])],
  };
}

export type ChatMessage = { id: string; from: 'user' | 'assistant'; text: string };

export const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: 'm0',
    from: 'assistant',
    text: "Hi, I'm your wellness assistant. I can talk through how you're feeling or point you to a resource — nothing here is a diagnosis, and anything serious is always better with a person.",
  },
];

export function assistantReply(input: string): string {
  const text = input.toLowerCase();
  if (text.includes('sleep')) {
    return "Sleep dipping is common with irregular shifts. A consistent wind-down 30 minutes before bed — no screens, dim light — tends to help more than extra hours in bed. Want me to add a reminder?";
  }
  if (text.includes('stress') || text.includes('anx')) {
    return "That sounds like a lot to carry. A two-minute breathing reset can take the edge off in the moment — in for 4, hold for 4, out for 6, repeat six times. If this feeling sticks around, the Resources tab has a direct line to your welfare team.";
  }
  if (text.includes('tired') || text.includes('fatigue') || text.includes('energy')) {
    return "Fatigue stacks up quietly. Your trend shows a dip over the last few days — nothing alarming, but worth an earlier night if your schedule allows it.";
  }
  return "Thanks for sharing that. I've noted it alongside your check-ins — nothing here is stored as a diagnosis. Would it help to see your recent trend, or talk to a welfare contact?";
}

export type PatternFlag = {
  id: string;
  unit: string;
  groupSize: number;
  metric: string;
  direction: 'up' | 'down';
  note: string;
};

export const ADMIN_TREND = [52, 55, 50, 58, 61, 57, 63, 60, 66, 64, 69, 65, 71, 68];
export const ADMIN_TREND_LABELS = ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W8', 'W9', 'W10', 'W11', 'W12', 'W13', 'W14'];

export const PATTERN_FLAGS: PatternFlag[] = [
  { id: 'f1', unit: 'Unit 3 — Logistics', groupSize: 14, metric: 'Fatigue', direction: 'up', note: 'Trending up over 9 days' },
  { id: 'f2', unit: 'Unit 7 — Night Ops', groupSize: 11, metric: 'Sleep', direction: 'down', note: 'Below baseline for 2 weeks' },
  { id: 'f3', unit: 'Unit 2 — Training', groupSize: 22, metric: 'Workload', direction: 'up', note: 'Spike after schedule change' },
];

export type Initiative = {
  id: string;
  title: string;
  description: string;
  status: 'active' | 'draft' | 'completed';
  audience: string;
};

export const INITIATIVES: Initiative[] = [
  {
    id: 'i1',
    title: 'Sleep & recovery workshop',
    description: 'A 45-minute session on shift-work sleep hygiene, run by the welfare team.',
    status: 'active',
    audience: 'All personnel',
  },
  {
    id: 'i2',
    title: 'Peer support circles',
    description: 'Small, confidential peer groups meeting fortnightly.',
    status: 'active',
    audience: 'Opt-in',
  },
  {
    id: 'i3',
    title: 'Workload review — Unit 3',
    description: 'Targeted review in response to a sustained fatigue pattern flag.',
    status: 'draft',
    audience: 'Unit 3 — Logistics',
  },
  {
    id: 'i4',
    title: 'Quarterly wellbeing briefing',
    description: 'Aggregated, anonymised summary shared with unit leadership.',
    status: 'completed',
    audience: 'Leadership',
  },
];
