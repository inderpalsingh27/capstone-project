const { query } = require('../config/db');

async function list(userId) {
  const { rows } = await query(
    'SELECT id, type, message, read, created_at AS "createdAt" FROM notifications WHERE user_id = $1 ORDER BY created_at DESC LIMIT 30',
    [userId],
  );
  return rows;
}

const markRead = async (userId, id) =>
  (await query('UPDATE notifications SET read = TRUE WHERE id = $2 AND user_id = $1', [userId, id])).rowCount > 0;

const announceInitiative = (initiative) =>
  query(
    `INSERT INTO notifications (user_id, type, message)
     SELECT id, 'initiative', $1 FROM users WHERE role = 'personnel' AND ($2::int IS NULL OR unit_id = $2)`,
    [`New welfare initiative: ${initiative.title}`, initiative.unitId],
  );

// In-app daily reminder, created the first time an opted-in user opens the app on a day without a check-in.
const ensureDailyReminder = (userId) =>
  query(
    `INSERT INTO notifications (user_id, type, message)
     SELECT u.id, 'reminder', 'A short check-in is available whenever you have two minutes.' FROM users u
     WHERE u.id = $1 AND u.role = 'personnel' AND u.reminders_enabled
       AND NOT EXISTS (SELECT 1 FROM wellness_assessments a WHERE a.user_id = u.id AND a.created_at::date = now()::date)
       AND NOT EXISTS (SELECT 1 FROM notifications n WHERE n.user_id = u.id AND n.type = 'reminder' AND n.created_at::date = now()::date)`,
    [userId],
  );

module.exports = { list, markRead, announceInitiative, ensureDailyReminder };
