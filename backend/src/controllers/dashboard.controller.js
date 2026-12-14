const assessments = require('../models/assessment.model');

async function me(req, res) {
  const history = await assessments.list(req.user.id);
  const latest = [...history].reverse().find((e) => e.analysis);
  res.json({ history, lastAnalysis: latest?.analysis ?? null });
}

module.exports = { me };
