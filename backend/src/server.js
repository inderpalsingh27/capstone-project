const env = require('./config/env');
const app = require('./app');
const migrate = require('./db/migrate');
const retention = require('./services/retentionService');
const { pool } = require('./config/db');

async function start() {
  await migrate();
  await retention.purge();
  const timer = setInterval(() => retention.purge().catch((e) => console.error('Retention failed:', e.message)), 86_400_000);
  const server = app.listen(env.port, () => console.log(`Welfare backend listening on port ${env.port}`));

  const shutdown = () => {
    clearInterval(timer);
    server.close(() => pool.end().then(() => process.exit(0)));
    setTimeout(() => process.exit(1), 10_000).unref();
  };
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

start().catch((err) => {
  console.error('Startup failed:', err.message);
  process.exit(1);
});
