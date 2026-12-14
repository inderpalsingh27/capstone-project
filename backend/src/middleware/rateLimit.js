const rateLimit = require('express-rate-limit');
const env = require('../config/env');

function limiter(windowMs, max, extra = {}) {
  return rateLimit({
    windowMs,
    max: env.isTest ? 10_000 : max,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many requests. Please wait a moment and try again.' },
    ...extra,
  });
}

module.exports = {
  apiLimiter: limiter(15 * 60_000, 600),
  authLimiter: limiter(15 * 60_000, 20, { skipSuccessfulRequests: true }),
  // Counts every request: these endpoints send email or check one-time codes.
  codeLimiter: limiter(15 * 60_000, 15),
  // Mounted after requireAuth, so it is keyed per user to protect the AI quota.
  aiLimiter: limiter(60_000, 20, { keyGenerator: (req) => req.user.id }),
};
