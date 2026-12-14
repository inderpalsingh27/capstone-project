const { query } = require('../config/db');
const { METRIC_KEYS } = require('../services/scoring');

const SELECT = `SELECT a.*, ai.summary, ai.tags, ai.crisis FROM wellness_assessments a
  LEFT JOIN ai_analysis ai ON ai.assessment_id = a.id`;

const toDto = (r) => ({
  id: r.id,
  date: r.date,
  scores: Object.fromEntries(METRIC_KEYS.map((k) => [k, r[k]])),
  wellbeing: r.wellbeing,
  details: r.details,
  voiceTone: r.voice_tone,
  analysis: r.summary ? { summary: r.summary, tags: r.tags, crisis: r.crisis } : null,
});

// One check-in per day: submitting again replaces that day's entry.
async function upsert(userId, { date, scores, wellbeing, details, voiceTone }) {
  const values = [userId, date, ...METRIC_KEYS.map((k) => scores[k]), wellbeing, JSON.stringify(details), voiceTone];
  const columns = ['user_id', 'date', ...METRIC_KEYS, 'wellbeing', 'details', 'voice_tone'];
  const { rows } = await query(
    `INSERT INTO wellness_assessments (${columns.join(',')})
     VALUES (${columns.map((_, i) => `$${i + 1}`).join(',')})
     ON CONFLICT (user_id, date) DO UPDATE SET
       ${columns.slice(2).map((c) => `${c} = EXCLUDED.${c}`).join(', ')}, created_at = now()
     RETURNING *`,
    values,
  );
  return toDto(rows[0]);
}

async function list(userId, { from, to } = {}) {
  const { rows } = await query(
    `${SELECT} WHERE a.user_id = $1 AND ($2::date IS NULL OR a.date >= $2) AND ($3::date IS NULL OR a.date <= $3)
     ORDER BY a.date`,
    [userId, from ?? null, to ?? null],
  );
  return rows.map(toDto);
}

// Scoped by owner so one user can never read another's check-in.
async function findOwned(userId, id) {
  const { rows } = await query(`${SELECT} WHERE a.id = $2 AND a.user_id = $1`, [userId, id]);
  return rows[0] && toDto(rows[0]);
}

module.exports = { upsert, list, findOwned };
