const { query } = require('../config/db');

const toDto = (r) => ({
  id: r.id,
  title: r.title,
  description: r.description,
  status: r.status,
  audience: r.audience,
  unitId: r.unit_id,
});

async function listForAdmin() {
  const { rows } = await query(
    `SELECT i.*, count(ii.user_id)::int AS interest_count FROM welfare_initiatives i
     LEFT JOIN initiative_interest ii ON ii.initiative_id = i.id
     GROUP BY i.id ORDER BY i.created_at DESC`,
  );
  return rows.map((r) => ({ ...toDto(r), interestCount: r.interest_count }));
}

// Drafts are never visible to personnel (BR-8); unit-targeted items only to that unit.
async function listForPersonnel(userId, unitId) {
  const { rows } = await query(
    `SELECT i.*, (ii.user_id IS NOT NULL) AS interested FROM welfare_initiatives i
     LEFT JOIN initiative_interest ii ON ii.initiative_id = i.id AND ii.user_id = $1
     WHERE i.status <> 'draft' AND (i.unit_id IS NULL OR i.unit_id = $2)
     ORDER BY i.status, i.created_at DESC`,
    [userId, unitId],
  );
  return rows.map((r) => ({ ...toDto(r), interested: r.interested }));
}

async function findById(id) {
  const { rows } = await query('SELECT * FROM welfare_initiatives WHERE id = $1', [id]);
  return rows[0] && toDto(rows[0]);
}

async function create({ title, description, audience, unitId, createdBy }) {
  const { rows } = await query(
    `INSERT INTO welfare_initiatives (title, description, audience, unit_id, created_by)
     VALUES ($1,$2,$3,$4,$5) RETURNING *`,
    [title, description, audience, unitId ?? null, createdBy],
  );
  return toDto(rows[0]);
}

async function update(id, { title, description, audience, unitId }) {
  const { rows } = await query(
    `UPDATE welfare_initiatives SET title = $2, description = $3, audience = $4, unit_id = $5, updated_at = now()
     WHERE id = $1 RETURNING *`,
    [id, title, description, audience, unitId ?? null],
  );
  return rows[0] && toDto(rows[0]);
}

async function setStatus(id, status) {
  const { rows } = await query(
    'UPDATE welfare_initiatives SET status = $2, updated_at = now() WHERE id = $1 RETURNING *',
    [id, status],
  );
  return rows[0] && toDto(rows[0]);
}

const remove = async (id) => (await query('DELETE FROM welfare_initiatives WHERE id = $1', [id])).rowCount > 0;

async function setInterest(userId, id, interested) {
  if (interested) {
    await query('INSERT INTO initiative_interest (user_id, initiative_id) VALUES ($1,$2) ON CONFLICT DO NOTHING', [userId, id]);
  } else {
    await query('DELETE FROM initiative_interest WHERE user_id = $1 AND initiative_id = $2', [userId, id]);
  }
}

module.exports = { listForAdmin, listForPersonnel, findById, create, update, setStatus, remove, setInterest };
