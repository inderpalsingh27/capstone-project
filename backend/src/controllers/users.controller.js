const bcrypt = require('bcryptjs');
const users = require('../models/user.model');
const schemas = require('../validators');
const HttpError = require('../utils/httpError');

async function me(req, res) {
  res.json({ user: users.toPublic(req.user) });
}

async function updateMe(req, res) {
  const changes = schemas.profile.parse(req.body);
  res.json({ user: users.toPublic(await users.update(req.user.id, changes)) });
}

// Withdrawing consent erases the account and everything linked to it (FR-2.3, FR-13.2).
async function deleteMe(req, res) {
  const { password } = schemas.deleteAccount.parse(req.body);
  if (!(await bcrypt.compare(password, req.user.password_hash))) throw new HttpError(403, 'Incorrect password');
  await users.remove(req.user.id);
  res.status(204).end();
}

module.exports = { me, updateMe, deleteMe };
