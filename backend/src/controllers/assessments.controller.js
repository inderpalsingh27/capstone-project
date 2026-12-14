const assessments = require('../models/assessment.model');
const analyses = require('../models/aiAnalysis.model');
const { assessmentSchema, rangeSchema } = require('../validators/assessment.validator');
const { composite } = require('../services/scoring');
const { analyze } = require('../services/analysisService');
const schemas = require('../validators');
const HttpError = require('../utils/httpError');

async function analyzeAndSave(entry) {
  const analysis = await analyze({ scores: entry.scores, details: entry.details, voiceTone: entry.voiceTone });
  await analyses.save(entry.id, analysis);
  const { summary, tags, crisis } = analysis;
  return { ...entry, analysis: { summary, tags, crisis } };
}

async function create(req, res) {
  const input = assessmentSchema.parse(req.body);
  const entry = await assessments.upsert(req.user.id, { ...input, wellbeing: composite(input.scores) });
  res.status(201).json({ assessment: await analyzeAndSave(entry) });
}

async function list(req, res) {
  res.json({ assessments: await assessments.list(req.user.id, rangeSchema.parse(req.query)) });
}

async function owned(req) {
  const entry = await assessments.findOwned(req.user.id, schemas.id.parse(req.params.id));
  if (!entry) throw new HttpError(404, 'Check-in not found');
  return entry;
}

async function get(req, res) {
  res.json({ assessment: await owned(req) });
}

async function reanalyze(req, res) {
  res.json({ assessment: await analyzeAndSave(await owned(req)) });
}

module.exports = { create, list, get, reanalyze };
