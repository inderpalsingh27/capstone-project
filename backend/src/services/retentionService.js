const { query } = require('../config/db');
const env = require('../config/env');

// Raw check-ins (and their analyses, by cascade) are deleted after the retention period (FR-13.3).
async function purge() {
  const { rowCount } = await query('DELETE FROM wellness_assessments WHERE date < now()::date - $1::int', [env.retentionDays]);
  await query("DELETE FROM notifications WHERE created_at < now() - interval '90 days'");
  if (rowCount) console.log(`Retention: removed ${rowCount} check-ins older than ${env.retentionDays} days.`);
}

module.exports = { purge };
