const { query } = require('../config/db');

const SELECT = `SELECT u.id, u.name, u.email, u.role, u.unit_id, un.name AS unit_name, u.consent_given, u.consent_at,
  u.reminders_enabled, u.token_version, u.password_hash, u.email_verified, u.locked_until FROM users u LEFT JOIN units un ON un.id = u.unit_id`;

const findById = async (id) => (await query(`${SELECT} WHERE u.id = $1`, [id])).rows[0];
const findByEmail = async (email) => (await query(`${SELECT} WHERE u.email = $1`, [email])).rows[0];

async function createPersonnel({ name, email, passwordHash, unitId, verified }) {
  const { rows } = await query(
    `INSERT INTO users (name, email, password_hash, role, unit_id, consent_given, consent_at, email_verified)
     VALUES ($1,$2,$3,'personnel',$4,TRUE,now(),$5) ON CONFLICT (email) DO NOTHING RETURNING id`,
    [name, email, passwordHash, unitId, verified],
  );
  return rows[0] && findById(rows[0].id);
}

async function update(id, { name, unitId, remindersEnabled }) {
  await query(
    `UPDATE users SET name = COALESCE($2, name), unit_id = COALESCE($3, unit_id),
       reminders_enabled = COALESCE($4, reminders_enabled) WHERE id = $1`,
    [id, name ?? null, unitId ?? null, remindersEnabled ?? null],
  );
  return findById(id);
}

// Locks the account for a while after repeated wrong passwords.
const recordFailedLogin = (id, max, minutes) =>
  query(
    `UPDATE users SET
       failed_logins = CASE WHEN failed_logins + 1 >= $2 THEN 0 ELSE failed_logins + 1 END,
       locked_until  = CASE WHEN failed_logins + 1 >= $2 THEN now() + make_interval(mins => $3) ELSE locked_until END
     WHERE id = $1`,
    [id, max, minutes],
  );
const clearFailedLogins = (id) => query('UPDATE users SET failed_logins = 0, locked_until = NULL WHERE id = $1', [id]);
const markVerified = (id) => query('UPDATE users SET email_verified = TRUE WHERE id = $1', [id]);

// Changing the password signs out every existing session.
const setPassword = (id, passwordHash) =>
  query(
    `UPDATE users SET password_hash = $2, token_version = token_version + 1, failed_logins = 0, locked_until = NULL
     WHERE id = $1`,
    [id, passwordHash],
  );

const revokeTokens = (id) => query('UPDATE users SET token_version = token_version + 1 WHERE id = $1', [id]);
const remove = (id) => query('DELETE FROM users WHERE id = $1', [id]);
const listUnits = async () => (await query('SELECT id, name FROM units ORDER BY id')).rows;

// Never send hashes or token versions to clients.
const toPublic = (u) => ({
  id: u.id,
  name: u.name,
  email: u.email,
  role: u.role,
  unitId: u.unit_id,
  unitName: u.unit_name,
  consentAt: u.consent_at,
  remindersEnabled: u.reminders_enabled,
});

module.exports = { recordFailedLogin, clearFailedLogins, markVerified, setPassword, findById, findByEmail, createPersonnel, update, revokeTokens, remove, listUnits, toPublic };
