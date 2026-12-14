// Every figure an administrator sees is produced here, and each one covers at least minGroupSize people.
const { query } = require('../config/db');
const env = require('../config/env');
const { METRICS } = require('./scoring');

const FLAG_THRESHOLD = 0.4; // change on the 1-5 scale

// Average per person first so frequent submitters do not dominate.
async function weeklyTrend(weeks) {
  const { rows } = await query(
    `WITH per_user AS (
       SELECT date_trunc('week', a.date)::date AS week, a.user_id, AVG(a.wellbeing) AS wellbeing
       FROM wellness_assessments a JOIN users u ON u.id = a.user_id
       WHERE u.role = 'personnel' AND a.date >= date_trunc('week', now())::date - (($1::int - 1) * 7)
       GROUP BY 1, 2)
     SELECT to_char(week, 'DD Mon') AS label, ROUND(AVG(wellbeing))::int AS value, COUNT(*)::int AS "groupSize"
     FROM per_user GROUP BY week HAVING COUNT(*) >= $2 ORDER BY week`,
    [weeks, env.minGroupSize],
  );
  return rows;
}

async function overview(weeks) {
  const trend = await weeklyTrend(weeks);
  const { rows } = await query(
    `SELECT COUNT(DISTINCT a.user_id)::int AS n FROM wellness_assessments a JOIN users u ON u.id = a.user_id
     WHERE u.role = 'personnel' AND a.date >= now()::date - ($1::int * 7)`,
    [weeks],
  );
  return {
    participating: rows[0].n >= env.minGroupSize ? rows[0].n : null,
    orgScore: trend.length ? trend[trend.length - 1].value : null,
    minGroupSize: env.minGroupSize,
    trend,
  };
}

// Compares the last 14 days with the 28 days before, per unit.
async function patternFlags() {
  const averages = METRICS.map((m) => `AVG(a.${m.key}) AS ${m.key}`).join(', ');
  const rollup = METRICS.map((m) => `AVG(${m.key})::float AS ${m.key}`).join(', ');
  const { rows } = await query(
    `WITH per_user AS (
       SELECT u.unit_id, a.user_id, (a.date > now()::date - 14) AS recent, ${averages}
       FROM wellness_assessments a JOIN users u ON u.id = a.user_id
       WHERE u.role = 'personnel' AND u.unit_id IS NOT NULL AND a.date > now()::date - 42
       GROUP BY 1, 2, 3)
     SELECT p.unit_id, un.name AS unit, p.recent, COUNT(*)::int AS n, ${rollup}
     FROM per_user p JOIN units un ON un.id = p.unit_id
     GROUP BY p.unit_id, un.name, p.recent HAVING COUNT(*) >= $1`,
    [env.minGroupSize],
  );

  const flags = [];
  for (const now of rows.filter((r) => r.recent)) {
    const before = rows.find((r) => !r.recent && r.unit_id === now.unit_id);
    if (!before) continue;
    for (const { key, label, invert } of METRICS) {
      const delta = now[key] - before[key];
      const worse = invert ? delta : -delta;
      if (worse < FLAG_THRESHOLD) continue;
      flags.push({
        id: `${now.unit_id}-${key}`,
        unit: now.unit,
        groupSize: Math.min(now.n, before.n),
        metric: label,
        direction: delta > 0 ? 'up' : 'down',
        note: `${delta > 0 ? 'Higher' : 'Lower'} by ${Math.abs(delta).toFixed(1)} points over the last 2 weeks`,
        magnitude: worse,
      });
    }
  }
  return flags.sort((a, b) => b.magnitude - a.magnitude).map(({ magnitude, ...f }) => f);
}

module.exports = { overview, patternFlags };
