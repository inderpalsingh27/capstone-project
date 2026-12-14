const audit = require('../models/auditLog.model');

async function list(_req, res) {
  res.json({ logs: await audit.recent() });
}

module.exports = { list };
