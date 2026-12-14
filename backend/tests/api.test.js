const request = require('supertest');
const bcrypt = require('bcryptjs');
const app = require('../src/app');
const migrate = require('../src/db/migrate');
const { pool, query } = require('../src/config/db');
const { METRIC_KEYS } = require('../src/services/scoring');
const { outbox } = require('../src/services/mailService');

const codeFor = (email, purpose) => outbox.filter((m) => m.to === email && m.purpose === purpose).pop()?.code;

const all = (v) => Object.fromEntries(METRIC_KEYS.map((k) => [k, v]));
const today = () => new Date().toISOString().slice(0, 10);
const auth = (token) => ({ Authorization: `Bearer ${token}` });
let units;
let admin;
let person;

async function register(email, unitId) {
  const res = await request(app)
    .post('/api/auth/register')
    .send({ name: 'Test Person', email, password: 'password-123', unitId, consent: true });
  expect(res.body).toEqual({ verificationRequired: true });
  const verified = await request(app).post('/api/auth/verify-email').send({ email, code: codeFor(email, 'verify') });
  expect(verified.status).toBe(200);
  return verified.body;
}

const checkIn = (token, scores, extra = {}) =>
  request(app).post('/api/assessments').set(auth(token)).send({ date: today(), scores, ...extra });

beforeAll(async () => {
  await query('DROP SCHEMA public CASCADE; CREATE SCHEMA public;');
  await migrate();
  units = (await request(app).get('/api/auth/units')).body.units;
  await query(
    `INSERT INTO users (name, email, password_hash, role, consent_given) VALUES ('Admin', 'admin@t.test', $1, 'welfare_admin', TRUE)`,
    [await bcrypt.hash('password-123', 4)],
  );
  admin = (await request(app).post('/api/auth/login').send({ email: 'admin@t.test', password: 'password-123' })).body;
  person = await register('p@t.test', units[0].id);
});

afterAll(() => pool.end());

test('health check reaches the database', async () => {
  expect((await request(app).get('/health')).body).toEqual({ status: 'ok' });
});

test('registration requires consent and cannot create an admin', async () => {
  const base = { name: 'No Consent', email: 'n@t.test', password: 'password-123', unitId: units[0].id };
  expect((await request(app).post('/api/auth/register').send({ ...base, consent: false })).status).toBe(400);
  const res = await request(app).post('/api/auth/register').send({ ...base, consent: true, role: 'welfare_admin' });
  expect(res.status).toBe(201);
  expect(res.body.token).toBeUndefined();
  const { body } = await request(app).post('/api/auth/verify-email').send({ email: base.email, code: codeFor(base.email, 'verify') });
  expect(body.user.role).toBe('personnel');
  expect(body.user.password_hash).toBeUndefined();
  expect((await request(app).post('/api/auth/register').send({ ...base, consent: true })).status).toBe(409);
});

test('wrong password is rejected', async () => {
  const res = await request(app).post('/api/auth/login').send({ email: 'p@t.test', password: 'nope' });
  expect(res.status).toBe(401);
});

test('AT-2 and AT-3: access control', async () => {
  expect((await request(app).get('/api/admin/overview')).status).toBe(401);
  expect((await request(app).get('/api/admin/overview').set(auth(person.token))).status).toBe(403);
  expect((await request(app).get('/api/assessments').set(auth(admin.token))).status).toBe(403);
  expect((await request(app).get('/api/assessments').set(auth('garbage'))).status).toBe(401);
});

test('AT-7: invalid scores are rejected', async () => {
  for (const bad of [0, 6, 2.5, '3']) {
    expect((await checkIn(person.token, { ...all(3), sleep: bad })).status).toBe(400);
  }
  expect((await checkIn(person.token, all(3), { date: '2001-01-01' })).status).toBe(400);
});

test('AT-8: check-in succeeds with the rule-based fallback and one entry per day', async () => {
  const first = await checkIn(person.token, all(3));
  expect(first.status).toBe(201);
  expect(first.body.assessment.wellbeing).toBe(50);
  expect(first.body.assessment.analysis.summary).toMatch(/steady/);
  await checkIn(person.token, { ...all(3), stress: 5 });
  const list = await request(app).get('/api/assessments').set(auth(person.token));
  expect(list.body.assessments).toHaveLength(1);
  const dash = await request(app).get('/api/dashboard/me').set(auth(person.token));
  expect(dash.body.lastAnalysis.tags).toContain('Stress');
});

test('a crisis note shows human support contacts', async () => {
  const res = await checkIn(person.token, { ...all(3), mood: 1 }, { details: { mood: { reasons: [], note: 'I want to die' } } });
  expect(res.body.assessment.analysis.crisis).toBe(true);
  expect(res.body.assessment.analysis.summary).toMatch(/14416/);
});

test('one user cannot read another user check-in', async () => {
  const mine = (await checkIn(person.token, all(4))).body.assessment;
  const other = await register('other@t.test', units[1].id);
  expect((await request(app).get(`/api/assessments/${mine.id}`).set(auth(other.token))).status).toBe(404);
});

test('assistant validates input and falls back without a key', async () => {
  const send = (messages) => request(app).post('/api/ai/assistant').set(auth(person.token)).send({ messages });
  expect((await send([{ role: 'system', content: 'x' }])).status).toBe(400);
  expect((await send([{ role: 'user', content: 'I cannot sleep' }])).body.source).toBe('fallback');
  expect((await send([{ role: 'user', content: 'I want to end my life' }])).body.crisis).toBe(true);
});

test('AT-9: groups below 8 are never shown', async () => {
  await query('TRUNCATE wellness_assessments CASCADE');
  const overview = () => request(app).get('/api/admin/overview').set(auth(admin.token));
  for (let i = 0; i < 7; i++) {
    const p = await register(`g${i}@t.test`, units[2].id);
    await checkIn(p.token, all(4));
  }
  let res = await overview();
  expect(res.body).toMatchObject({ participating: null, orgScore: null, trend: [] });
  const eighth = await register('g7@t.test', units[2].id);
  await checkIn(eighth.token, all(4));
  res = await overview();
  expect(res.body).toMatchObject({ participating: 8, orgScore: 58, minGroupSize: 8 });
  expect(JSON.stringify(res.body)).not.toMatch(/g0@t\.test|Test Person/);
});

test('pattern flags compare the last 2 weeks with the 4 before', async () => {
  const { rows } = await query(`SELECT id FROM users WHERE email LIKE 'g%@t.test'`);
  const keys = METRIC_KEYS.join(',');
  for (const { id } of rows) {
    await query(
      `INSERT INTO wellness_assessments (user_id, date, ${keys}, wellbeing)
       VALUES ($1, now()::date - 30, 4,4,2,4,4,4,4,4,4, 70)`,
      [id],
    );
  }
  const res = await request(app).get('/api/admin/flags').set(auth(admin.token));
  expect(res.body.flags).toEqual([expect.objectContaining({ metric: 'Fatigue', direction: 'up', groupSize: 8 })]);
});

test('AT-11: initiative lifecycle, visibility, interest, notification and audit', async () => {
  const body = { title: 'Peer circle', description: 'Fortnightly groups', audience: 'Unit 1', unitId: units[0].id };
  expect((await request(app).post('/api/initiatives').set(auth(person.token)).send(body)).status).toBe(403);
  const { initiative } = (await request(app).post('/api/initiatives').set(auth(admin.token)).send(body)).body;
  const mine = () => request(app).get('/api/initiatives').set(auth(person.token));
  expect((await mine()).body.initiatives).toHaveLength(0);

  await request(app).patch(`/api/initiatives/${initiative.id}/status`).set(auth(admin.token)).send({ status: 'active' });
  expect((await mine()).body.initiatives).toHaveLength(1);
  const notes = (await request(app).get('/api/notifications').set(auth(person.token))).body.notifications;
  expect(notes[0].message).toMatch(/Peer circle/);
  expect((await request(app).patch(`/api/notifications/${notes[0].id}/read`).set(auth(person.token))).status).toBe(204);

  await request(app).post(`/api/initiatives/${initiative.id}/interest`).set(auth(person.token)).send({ interested: true });
  const list = (await request(app).get('/api/initiatives').set(auth(admin.token))).body.initiatives;
  expect(list[0].interestCount).toBe(1);
  const logs = (await request(app).get('/api/admin/audit').set(auth(admin.token))).body.logs;
  expect(logs.map((l) => l.action)).toEqual(expect.arrayContaining(['create', 'status:active']));
});

test('reports export as CSV and PDF', async () => {
  const csv = await request(app).get('/api/admin/reports?format=csv').set(auth(admin.token));
  expect(csv.headers['content-type']).toMatch(/text\/csv/);
  expect(csv.text).toMatch(/Composite wellbeing trend/);
  const pdf = await request(app).get('/api/admin/reports?format=pdf&sections=flags').set(auth(admin.token)).buffer(true);
  expect(pdf.headers['content-type']).toBe('application/pdf');
  expect(Number(pdf.headers['content-length'] || pdf.body.length)).toBeGreaterThan(500);
});

test('logout revokes the token and account deletion erases data', async () => {
  const temp = await register('temp@t.test', units[0].id);
  await checkIn(temp.token, all(3));
  await request(app).post('/api/auth/logout').set(auth(temp.token));
  expect((await request(app).get('/api/users/me').set(auth(temp.token))).status).toBe(401);

  const again = (await request(app).post('/api/auth/login').send({ email: 'temp@t.test', password: 'password-123' })).body;
  const del = (password) => request(app).delete('/api/users/me').set(auth(again.token)).send({ password });
  expect((await del('wrong')).status).toBe(403);
  expect((await del('password-123')).status).toBe(204);
  const { rows } = await query('SELECT count(*)::int AS n FROM wellness_assessments WHERE user_id = $1', [temp.user.id]);
  expect(rows[0].n).toBe(0);
});

const post = (path, body) => request(app).post(`/api/auth/${path}`).send(body);

test('unverified accounts get no session, and codes allow only 5 guesses', async () => {
  const email = 'unverified@t.test';
  await post('register', { name: 'Un Verified', email, password: 'password-123', unitId: units[0].id, consent: true });
  expect((await post('login', { email, password: 'password-123' })).body).toEqual({ verificationRequired: true });
  const real = codeFor(email, 'verify');
  const wrong = real === '000000' ? '111111' : '000000';
  for (let i = 0; i < 5; i++) expect((await post('verify-email', { email, code: wrong })).status).toBe(400);
  expect((await post('verify-email', { email, code: real })).status).toBe(400);
});

test('five wrong passwords lock the account; a reset unlocks it and revokes old sessions', async () => {
  const account = await register('lock@t.test', units[0].id);
  const email = 'lock@t.test';
  for (let i = 0; i < 5; i++) expect((await post('login', { email, password: 'wrong' })).status).toBe(401);
  expect((await post('login', { email, password: 'password-123' })).status).toBe(429);

  expect((await post('forgot-password', { email: 'nobody@t.test' })).status).toBe(204);
  expect((await post('forgot-password', { email })).status).toBe(204);
  const code = codeFor(email, 'reset');
  expect((await post('reset-password', { email, code, password: 'short' })).status).toBe(400);
  expect((await post('reset-password', { email, code, password: 'brand-new-pass-9' })).status).toBe(204);
  expect((await post('reset-password', { email, code, password: 'another-pass-9' })).status).toBe(400);
  expect((await request(app).get('/api/users/me').set(auth(account.token))).status).toBe(401);
  expect((await post('login', { email, password: 'brand-new-pass-9' })).body.token).toBeDefined();
});

test('changing the password requires the current one and rotates the session', async () => {
  const account = await register('change@t.test', units[0].id);
  const change = (currentPassword) =>
    post('change-password', { currentPassword, newPassword: 'next-password-42' }).set(auth(account.token));
  expect((await change('wrong')).status).toBe(403);
  const res = await change('password-123');
  expect((await request(app).get('/api/users/me').set(auth(account.token))).status).toBe(401);
  expect((await request(app).get('/api/users/me').set(auth(res.body.token))).status).toBe(200);
});
