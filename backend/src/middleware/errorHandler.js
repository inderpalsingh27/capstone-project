const { ZodError } = require('zod');

// eslint-disable-next-line no-unused-vars
module.exports = function errorHandler(err, _req, res, _next) {
  if (err instanceof ZodError) {
    const issue = err.issues[0];
    return res.status(400).json({ error: `${issue.path.join('.') || 'body'}: ${issue.message}` });
  }
  if (err.code === '22P02') return res.status(400).json({ error: 'Invalid identifier' });
  if (err.code === '23503') return res.status(400).json({ error: 'Referenced record does not exist' });
  const status = err.status || err.statusCode || 500;
  if (status >= 500) console.error(err);
  res.status(status).json({ error: status >= 500 ? 'Internal server error' : err.message });
};
