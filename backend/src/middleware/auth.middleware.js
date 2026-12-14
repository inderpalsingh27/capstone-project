const jwt = require('jsonwebtoken');
const env = require('../config/env');
const users = require('../models/user.model');
const HttpError = require('../utils/httpError');
const asyncHandler = require('../utils/asyncHandler');

module.exports = asyncHandler(async function requireAuth(req, _res, next) {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) throw new HttpError(401, 'Authentication required');
  let payload;
  try {
    payload = jwt.verify(token, env.jwtSecret, { algorithms: ['HS256'] });
  } catch {
    throw new HttpError(401, 'Session expired or invalid');
  }
  // Role and revocation are read from the database, never trusted from the token.
  const user = await users.findById(payload.sub);
  if (!user || user.token_version !== payload.v) throw new HttpError(401, 'Session expired or invalid');
  req.user = user;
  next();
});
