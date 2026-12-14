const { query } = require('../config/db');

const record = (req, action, entity, entityId = null) =>
  query('INSERT INTO audit_logs (actor_id, action, entity, entity_id, ip) VALUES ($1,$2,$3,$4,$5)', [
    req.user.id,
    action,
    entity,
    entityId,
    req.ip,
  ]);

async function recent(limit = 100) {
  const { rows } = await query(
    `SELECT l.id, COALESCE(u.name, 'Deleted account') AS actor, l.action, l.entity, l.entity_id AS "entityId", l.created_at AS "createdAt"
     FROM audit_logs l LEFT JOIN users u ON u.id = l.actor_id ORDER BY l.id DESC LIMIT $1`,
    [limit],
  );
  return rows;
}

module.exports = { record, recent };
