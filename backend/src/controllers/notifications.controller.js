const notifications = require('../models/notification.model');
const schemas = require('../validators');
const HttpError = require('../utils/httpError');

async function list(req, res) {
  await notifications.ensureDailyReminder(req.user.id);
  res.json({ notifications: await notifications.list(req.user.id) });
}

async function read(req, res) {
  if (!(await notifications.markRead(req.user.id, schemas.id.parse(req.params.id)))) {
    throw new HttpError(404, 'Notification not found');
  }
  res.status(204).end();
}

module.exports = { list, read };
