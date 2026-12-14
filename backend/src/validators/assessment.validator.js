const { z } = require('zod');
const { METRIC_KEYS, FOLLOW_UP_REASONS, VOICE_TONES } = require('../services/scoring');

const score = z.number().int().min(1).max(5);
const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD');

const detail = z.object({
  reasons: z.array(z.enum(FOLLOW_UP_REASONS)).max(FOLLOW_UP_REASONS.length).default([]),
  note: z.string().max(500).default(''),
});

const assessmentSchema = z.object({
  // The client's local calendar day; allow one day either side of UTC for time zones.
  date: day.refine((d) => Math.abs(Date.parse(d) - Date.parse(new Date().toISOString().slice(0, 10))) <= 86_400_000, {
    message: 'Check-ins can only be recorded for today',
  }),
  scores: z.object(Object.fromEntries(METRIC_KEYS.map((k) => [k, score]))).strict(),
  details: z.object(Object.fromEntries(METRIC_KEYS.map((k) => [k, detail.optional()]))).strict().default({}),
  voiceTone: z.enum(VOICE_TONES).nullable().default(null),
});

const rangeSchema = z.object({ from: day.optional(), to: day.optional() });

module.exports = { assessmentSchema, rangeSchema };
