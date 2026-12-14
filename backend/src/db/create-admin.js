// Creates (or promotes) a welfare administrator. Admin accounts can never be self-registered.
// Usage: ADMIN_EMAIL=.. ADMIN_NAME=.. ADMIN_PASSWORD=.. npm run create-admin
const bcrypt = require('bcryptjs');
const { pool } = require('../config/db');

async function main() {
  const { ADMIN_EMAIL: email, ADMIN_NAME: name, ADMIN_PASSWORD: password } = process.env;
  if (!email || !name || !password || password.length < 8) {
    throw new Error('Set ADMIN_EMAIL, ADMIN_NAME and ADMIN_PASSWORD (min 8 characters).');
  }
  await pool.query(
    `INSERT INTO users (name, email, password_hash, role, consent_given, consent_at)
     VALUES ($1, $2, $3, 'welfare_admin', TRUE, now())
     ON CONFLICT (email) DO UPDATE SET role = 'welfare_admin', password_hash = EXCLUDED.password_hash,
       token_version = users.token_version + 1, email_verified = TRUE, failed_logins = 0, locked_until = NULL`,
    [name, email.toLowerCase(), await bcrypt.hash(password, 12)],
  );
  console.log('Welfare administrator is ready.');
}

main()
  .catch((err) => {
    console.error(err.message);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
