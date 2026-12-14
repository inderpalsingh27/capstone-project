const initiatives = require('../models/welfareInitiative.model');
const notifications = require('../models/notification.model');
const audit = require('../models/auditLog.model');
const schemas = require('../validators');
const HttpError = require('../utils/httpError');

const notFound = () => new HttpError(404, 'Initiative not found');

async function list(req, res) {
  const items =
    req.user.role === 'welfare_admin'
      ? await initiatives.listForAdmin()
      : await initiatives.listForPersonnel(req.user.id, req.user.unit_id);
  res.json({ initiatives: items });
}

async function create(req, res) {
  const item = await initiatives.create({ ...schemas.initiative.parse(req.body), createdBy: req.user.id });
  await audit.record(req, 'create', 'initiative', item.id);
  res.status(201).json({ initiative: item });
}

async function update(req, res) {
  const item = await initiatives.update(schemas.id.parse(req.params.id), schemas.initiative.parse(req.body));
  if (!item) throw notFound();
  await audit.record(req, 'update', 'initiative', item.id);
  res.json({ initiative: item });
}

async function setStatus(req, res) {
  const id = schemas.id.parse(req.params.id);
  const { status } = schemas.status.parse(req.body);
  const before = await initiatives.findById(id);
  if (!before) throw notFound();
  const item = await initiatives.setStatus(id, status);
  if (status === 'active' && before.status === 'draft') await notifications.announceInitiative(item);
  await audit.record(req, `status:${status}`, 'initiative', id);
  res.json({ initiative: item });
}

async function remove(req, res) {
  const id = schemas.id.parse(req.params.id);
  if (!(await initiatives.remove(id))) throw notFound();
  await audit.record(req, 'delete', 'initiative', id);
  res.status(204).end();
}

async function interest(req, res) {
  const id = schemas.id.parse(req.params.id);
  const { interested } = schemas.interest.parse(req.body);
  const item = await initiatives.findById(id);
  if (!item || item.status !== 'active' || (item.unitId && item.unitId !== req.user.unit_id)) throw notFound();
  await initiatives.setInterest(req.user.id, id, interested);
  res.json({ interested });
}

module.exports = { list, create, update, setStatus, remove, interest };
