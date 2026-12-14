const HttpError = require('../utils/httpError');

module.exports = function requireRole(role) {
  return (req, _res, next) => next(req.user?.role === role ? undefined : new HttpError(403, 'Not permitted'));
};
