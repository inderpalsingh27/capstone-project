const { composite, METRIC_KEYS, concerning } = require('../src/services/scoring');
const { hasCrisisSignal, isForbidden, redact } = require('../src/services/safety');
const { ruleBased } = require('../src/services/analysisService');
const { toCsv } = require('../src/services/reportService');
const { pool } = require('../src/config/db');

const all = (v) => Object.fromEntries(METRIC_KEYS.map((k) => [k, v]));
afterAll(() => pool.end());

test('AT-4 and AT-5: wellbeing score', () => {
  expect(composite(all(3))).toBe(50);
  expect(composite({ ...all(5), stress: 1, fatigue: 1, physical: 1 })).toBe(100);
  expect(composite({ ...all(1), stress: 5, fatigue: 5, physical: 5 })).toBe(0);
});

test('inverted metrics are concerning when high', () => {
  expect(concerning({ ...all(3), stress: 5 }).map((m) => m.key)).toEqual(['stress']);
});

test('crisis phrases are detected, ordinary tiredness is not', () => {
  for (const text of ['I want to die', 'thinking about suicide', 'I keep hurting myself', 'mujhe marna chahta hoon']) {
    expect(hasCrisisSignal(text)).toBe(true);
  }
  for (const text of ['I am dead tired after night shift', 'this workload is killing my sleep']) {
    expect(hasCrisisSignal(text)).toBe(false);
  }
});

test('AT-14: diagnostic wording is rejected, disclaimers are allowed', () => {
  expect(isForbidden('You may have depression.')).toBe(true);
  expect(isForbidden('Try some melatonin tonight.')).toBe(true);
  expect(isForbidden('This could affect your promotion.')).toBe(true);
  expect(isForbidden('This is not a diagnosis, just an observation.')).toBe(false);
});

test('identifiers are redacted before leaving the server', () => {
  expect(redact('mail me at a.b@x.com or +91 98765 43210')).toBe('mail me at [email] or [number]');
});

test('AT-6: rule-based observation names the concerning metric', () => {
  const r = ruleBased({ scores: { ...all(3), stress: 5 }, details: { stress: { reasons: ['Workload'] } } });
  expect(r.tags).toEqual(expect.arrayContaining(['Stress', 'Workload']));
  expect(r.summary).toMatch(/not a diagnosis/);
});

test('CSV export neutralises formulas', () => {
  const csv = toCsv({ title: '=1+1', minGroupSize: 8, sections: {} });
  expect(csv.startsWith(`"'=1+1"`)).toBe(true);
});

test('FR-5.8: unsafe or malformed AI output falls back to the rule-based observation', async () => {
  const groq = require('../src/services/groqService');
  const { analyze } = require('../src/services/analysisService');
  const spy = jest.spyOn(groq, 'chat');
  const input = { scores: { ...all(3), sleep: 1 } };
  for (const bad of ['not json', JSON.stringify({ summary: 'You may have depression, see a doctor soon.' })]) {
    spy.mockResolvedValueOnce(bad);
    expect((await analyze(input)).model).toBe('rule-based');
  }
  spy.mockResolvedValueOnce(JSON.stringify({ summary: 'Sleep looks low today. An earlier night may help.', crisis: false }));
  expect(await analyze(input)).toMatchObject({ tags: ['Sleep', 'Non-clinical'], crisis: false });
  spy.mockRestore();
});
