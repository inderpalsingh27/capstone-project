// TODO: restrict access by role (personnel vs welfare_admin)

module.exports = function requireRole(_role) {
  return (_req, _res, next) => next();
};
