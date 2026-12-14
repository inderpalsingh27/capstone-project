// The only module that talks to the AI provider.
const env = require('../config/env');

const BASE_URL = 'https://api.groq.com/openai/v1';
const TIMEOUT_MS = 8_000;

async function call(path, options, timeoutMs = TIMEOUT_MS) {
  if (!env.groqApiKey) throw new Error('GROQ_API_KEY is not configured');
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: { Authorization: `Bearer ${env.groqApiKey}`, ...options.headers },
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`Groq ${res.status}: ${body.slice(0, 200)}`);
  }
  return res.json();
}

async function chat(messages, { json = false, maxTokens = 900, temperature = 0.4 } = {}) {
  const body = { model: env.groqModel, messages, temperature, max_completion_tokens: maxTokens };
  if (json) body.response_format = { type: 'json_object' };
  if (env.groqModel.startsWith('openai/gpt-oss')) body.reasoning_effort = 'low';
  const data = await call('/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const content = data.choices?.[0]?.message?.content?.trim();
  if (!content) throw new Error('Groq returned an empty response');
  return content;
}

async function transcribe(buffer, mimeType) {
  const ext = { 'audio/mp4': 'm4a', 'audio/ogg': 'ogg', 'audio/wav': 'wav', 'audio/mpeg': 'mp3' }[mimeType] || 'webm';
  const form = new FormData();
  form.append('file', new Blob([buffer], { type: mimeType }), `note.${ext}`);
  form.append('model', env.groqSttModel);
  form.append('response_format', 'json');
  const data = await call('/audio/transcriptions', { method: 'POST', body: form }, 20_000);
  return String(data.text || '').trim();
}

module.exports = { chat, transcribe };
