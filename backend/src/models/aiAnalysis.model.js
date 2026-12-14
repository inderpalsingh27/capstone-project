const { query } = require('../config/db');

async function save(assessmentId, { summary, tags, crisis, model, promptVersion }) {
  await query(
    `INSERT INTO ai_analysis (assessment_id, summary, tags, crisis, model, prompt_version)
     VALUES ($1,$2,$3,$4,$5,$6)
     ON CONFLICT (assessment_id) DO UPDATE SET summary = EXCLUDED.summary, tags = EXCLUDED.tags,
       crisis = EXCLUDED.crisis, model = EXCLUDED.model, prompt_version = EXCLUDED.prompt_version, created_at = now()`,
    [assessmentId, summary, tags, crisis, model, promptVersion],
  );
}

module.exports = { save };
