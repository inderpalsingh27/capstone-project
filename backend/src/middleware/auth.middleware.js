// TODO: verify JWT / Supabase session and attach req.user

module.exports = function requireAuth(_req, _res, next) {
  next();
};
