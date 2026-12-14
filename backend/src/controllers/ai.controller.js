const analysis = require('../services/analysisService');
const schemas = require('../validators');
const HttpError = require('../utils/httpError');

async function assistant(req, res) {
  const { messages } = schemas.assistant.parse(req.body);
  res.json(await analysis.assistantReply(messages));
}

async function voiceTone(req, res) {
  if (!Buffer.isBuffer(req.body) || req.body.length === 0) throw new HttpError(400, 'Send an audio recording');
  const mimeType = req.headers['content-type'].split(';')[0];
  try {
    res.json(await analysis.voiceTone(req.body, mimeType));
  } catch (err) {
    console.warn('Voice tone unavailable:', err.message);
    throw new HttpError(503, 'Tone analysis is unavailable right now. You can continue without it.');
  }
}

module.exports = { assistant, voiceTone };
