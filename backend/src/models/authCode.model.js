const { query } = require('../config/db');

// Issues a fresh code unless one was sent in the last `cooldownSeconds`.
async function replace(userId, purpose, codeHash, minutes, cooldownSeconds) {
  const { rowCount } = await query(
    `INSERT INTO auth_codes (user_id, purpose, code_hash, expires_at)
     VALUES ($1, $2, $3, now() + make_interval(mins => $4))
     ON CONFLICT (user_id, purpose) DO UPDATE
       SET code_hash = EXCLUDED.code_hash, expires_at = EXCLUDED.expires_at, attempts = 0, created_at = now()
       WHERE auth_codes.created_at < now() - make_interval(secs => $5)`,
    [userId, purpose, codeHash, minutes, cooldownSeconds],
  );
  return rowCount > 0;
}

// Counts the attempt atomically so parallel guesses cannot exceed the limit.
async function attempt(userId, purpose, maxAttempts) {
  const { rows } = await query(
    `UPDATE auth_codes SET attempts = attempts + 1
     WHERE user_id = $1 AND purpose = $2 AND expires_at > now() AND attempts < $3 RETURNING code_hash`,
    [userId, purpose, maxAttempts],
  );
  return rows[0]?.code_hash;
}

const consume = async (userId, purpose) =>
  (await query('DELETE FROM auth_codes WHERE user_id = $1 AND purpose = $2', [userId, purpose])).rowCount > 0;

module.exports = { replace, attempt, consume };
