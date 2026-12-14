const METRICS = [
  { key: 'stress', label: 'Stress', invert: true },
  { key: 'sleep', label: 'Sleep' },
  { key: 'fatigue', label: 'Fatigue', invert: true },
  { key: 'mood', label: 'Mood' },
  { key: 'energy', label: 'Energy' },
  { key: 'workload', label: 'Workload' },
  { key: 'focus', label: 'Focus' },
  { key: 'social', label: 'Social connection' },
  { key: 'physical', label: 'Physical tension', invert: true },
];

const METRIC_KEYS = METRICS.map((m) => m.key);
const FOLLOW_UP_REASONS = ['Workload', 'Sleep', 'Personal', 'Health', 'Team', 'Other'];
const VOICE_TONES = ['Calm and steady', 'A little tense', 'Tired', 'Upbeat'];

// Wellbeing = round(((avg - 1) / 4) * 100), inverted metrics counted as 6 - v (FR-5.1).
function composite(scores) {
  const avg = METRICS.reduce((sum, { key, invert }) => sum + (invert ? 6 - scores[key] : scores[key]), 0) / METRICS.length;
  return Math.round(((avg - 1) / 4) * 100);
}

function concerning(scores) {
  return METRICS.filter(({ key, invert }) => (invert ? scores[key] >= 4 : scores[key] <= 2));
}

module.exports = { METRICS, METRIC_KEYS, FOLLOW_UP_REASONS, VOICE_TONES, composite, concerning };
