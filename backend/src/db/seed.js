// Synthetic demo data only (SRS C-5). Refuses to run in production.
const bcrypt = require('bcryptjs');
const env = require('../config/env');
const { pool } = require('../config/db');
const migrate = require('./migrate');
const { METRICS, composite } = require('../services/scoring');

function seededRandom(seed) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

const isoDaysAgo = (n) => new Date(Date.now() - n * 86_400_000).toISOString().slice(0, 10);

async function upsertUser({ name, email, role, unitId, hash }) {
  const { rows } = await pool.query(
    `INSERT INTO users (name, email, password_hash, role, unit_id, consent_given, consent_at)
     VALUES ($1,$2,$3,$4,$5,TRUE,now())
     ON CONFLICT (email) DO UPDATE SET password_hash = EXCLUDED.password_hash, unit_id = EXCLUDED.unit_id
     RETURNING id`,
    [name, email, hash, role, unitId],
  );
  return rows[0].id;
}

async function seedHistory(userId, rand, days, bias) {
  for (let i = days; i >= 1; i--) {
    if (rand() < 0.15) continue;
    const scores = {};
    for (const { key, invert } of METRICS) {
      let base = invert ? 2.6 : 3.4;
      if (bias && i <= 14 && bias.metric === key) base += bias.shift;
      scores[key] = Math.min(5, Math.max(1, Math.round(base + (rand() - 0.5) * 1.8)));
    }
    const keys = METRICS.map((m) => m.key);
    await pool.query(
      `INSERT INTO wellness_assessments (user_id, date, ${keys.join(',')}, wellbeing)
       VALUES ($1,$2,${keys.map((_, n) => `$${n + 3}`).join(',')},$${keys.length + 3})
       ON CONFLICT (user_id, date) DO NOTHING`,
      [userId, isoDaysAgo(i), ...keys.map((k) => scores[k]), composite(scores)],
    );
  }
}

async function main() {
  if (env.isProd) throw new Error('Refusing to seed synthetic data in production.');
  const password = process.env.DEMO_PASSWORD;
  if (!password || password.length < 8) throw new Error('Set DEMO_PASSWORD (min 8 characters) in backend/.env.');

  await migrate();
  const hash = await bcrypt.hash(password, 12);
  const { rows: units } = await pool.query('SELECT id, name FROM units ORDER BY id');
  const rand = seededRandom(42);

  const adminId = await upsertUser({ name: 'R. Chen', email: 'admin@demo.test', role: 'welfare_admin', unitId: null, hash });
  const demoId = await upsertUser({
    name: 'J. Alvarez',
    email: 'personnel@demo.test',
    role: 'personnel',
    unitId: units[0].id,
    hash,
  });
  await seedHistory(demoId, rand, 70);

  // Group sizes are deliberately mixed: the last unit stays below the minimum and must be suppressed.
  const plan = [
    { size: 9 },
    { size: 12 },
    { size: 14, bias: { metric: 'fatigue', shift: 1.2 } },
    { size: 5, bias: { metric: 'sleep', shift: -1.2 } },
  ];
  for (const [u, { size, bias }] of plan.entries()) {
    for (let p = 0; p < size; p++) {
      const id = await upsertUser({
        name: `Synthetic ${u + 1}-${p + 1}`,
        email: `synthetic-${u + 1}-${p + 1}@demo.test`,
        role: 'personnel',
        unitId: units[u].id,
        hash,
      });
      await seedHistory(id, rand, 98, bias);
    }
  }

  const { rows } = await pool.query('SELECT count(*)::int AS n FROM welfare_initiatives');
  if (rows[0].n === 0) {
    const items = [
      ['Sleep & recovery workshop', 'A 45-minute session on shift-work sleep hygiene, run by the welfare team.', 'active', 'All personnel', null],
      ['Peer support circles', 'Small, confidential peer groups meeting fortnightly.', 'active', 'Opt-in', null],
      ['Workload review — Unit 3', 'Targeted review in response to a sustained fatigue pattern flag.', 'draft', 'Unit 3 — Logistics', units[2].id],
      ['Quarterly wellbeing briefing', 'Aggregated, anonymised summary shared with unit leadership.', 'completed', 'Leadership', null],
    ];
    for (const item of items) {
      await pool.query(
        `INSERT INTO welfare_initiatives (title, description, status, audience, unit_id, created_by)
         VALUES ($1,$2,$3,$4,$5,$6)`,
        [...item, adminId],
      );
    }
  }
  console.log('Seeded synthetic data. Demo logins: personnel@demo.test and admin@demo.test (password: DEMO_PASSWORD).');
}

main()
  .catch((err) => {
    console.error(err.message);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
