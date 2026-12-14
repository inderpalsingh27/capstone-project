const crypto = require('crypto');
const env = require('../config/env');
const codes = require('../models/authCode.model');
const mail = require('./mailService');

const MINUTES = 15;
const MAX_ATTEMPTS = 5;
const COOLDOWN_SECONDS = env.isTest ? 0 : 45;

// A 6-digit code is only guessable offline without a key, so store an HMAC.
const hash = (code) => crypto.createHmac('sha256', env.jwtSecret).update(code).digest('hex');

async function issue(user, purpose) {
  const code = String(crypto.randomInt(0, 1_000_000)).padStart(6, '0');
  if (!(await codes.replace(user.id, purpose, hash(code), MINUTES, COOLDOWN_SECONDS))) return;
  // Not awaited: a slow mail server must not reveal whether an account exists.
  mail.sendCode(user.email, purpose, code, MINUTES).catch((err) => console.error('Email failed:', err.message));
}

async function redeem(user, purpose, code) {
  const stored = await codes.attempt(user.id, purpose, MAX_ATTEMPTS);
  if (!stored || !crypto.timingSafeEqual(Buffer.from(stored), Buffer.from(hash(code)))) return false;
  return codes.consume(user.id, purpose); // single use
}

module.exports = { issue, redeem };
