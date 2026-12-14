const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const env = require('../config/env');
const users = require('../models/user.model');
const schemas = require('../validators');
const codes = require('../services/codeService');
const HttpError = require('../utils/httpError');

// Compared against when the email is unknown, so response timing does not reveal which accounts exist.
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', 12);

const session = (user) => ({
  token: jwt.sign({ sub: user.id, v: user.token_version }, env.jwtSecret, { expiresIn: env.jwtExpiresIn, algorithm: 'HS256' }),
  user: users.toPublic(user),
});

const MAX_FAILED_LOGINS = 5;
const LOCK_MINUTES = 15;
const BAD_CODE = 'That code is wrong or has expired. Request a new one.';

async function register(req, res) {
  const { name, email, password, unitId } = schemas.register.parse(req.body);
  const user = await users.createPersonnel({
    name,
    email,
    unitId,
    passwordHash: await bcrypt.hash(password, 12),
  });
  if (!user) throw new HttpError(409, 'An account with this email already exists');
  res.status(201).json(session(user));
}

async function login(req, res) {
  const { email, password } = schemas.login.parse(req.body);
  const user = await users.findByEmail(email);
  if (user?.locked_until > new Date()) {
    const minutes = Math.ceil((user.locked_until - Date.now()) / 60_000);
    throw new HttpError(429, `Too many failed attempts. Try again in ${minutes} minutes or reset your password.`);
  }
  const ok = await bcrypt.compare(password, user?.password_hash || DUMMY_HASH);
  if (!user || !ok) {
    if (user) await users.recordFailedLogin(user.id, MAX_FAILED_LOGINS, LOCK_MINUTES);
    throw new HttpError(401, 'Incorrect email or password');
  }
  await users.clearFailedLogins(user.id);
  res.json(session(user));
}

// Answers the same way whether or not the account exists.
async function forgotPassword(req, res) {
  const user = await users.findByEmail(schemas.emailOnly.parse(req.body).email);
  if (user) await codes.issue(user, 'reset');
  res.status(204).end();
}

async function resetPassword(req, res) {
  const { email, code, password } = schemas.resetPassword.parse(req.body);
  const user = await users.findByEmail(email);
  if (!user || !(await codes.redeem(user, 'reset', code))) throw new HttpError(400, BAD_CODE);
  await users.setPassword(user.id, await bcrypt.hash(password, 12));
  res.status(204).end();
}

async function changePassword(req, res) {
  const { currentPassword, newPassword } = schemas.changePassword.parse(req.body);
  if (!(await bcrypt.compare(currentPassword, req.user.password_hash))) throw new HttpError(403, 'Current password is incorrect');
  await users.setPassword(req.user.id, await bcrypt.hash(newPassword, 12));
  res.json(session(await users.findById(req.user.id)));
}

async function logout(req, res) {
  await users.revokeTokens(req.user.id);
  res.status(204).end();
}

async function units(_req, res) {
  res.json({ units: await users.listUnits() });
}

module.exports = { register, login, forgotPassword, resetPassword, changePassword, logout, units };
