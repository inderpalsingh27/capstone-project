const aggregation = require('../services/aggregationService');
const reports = require('../services/reportService');
const audit = require('../models/auditLog.model');
const schemas = require('../validators');

async function overview(req, res) {
  const { weeks } = schemas.overview.parse(req.query);
  await audit.record(req, 'view', 'overview');
  res.json(await aggregation.overview(Number(weeks)));
}

async function flags(req, res) {
  await audit.record(req, 'view', 'pattern_flags');
  res.json({ flags: await aggregation.patternFlags() });
}

async function report(req, res) {
  const { format, sections } = schemas.report.parse(req.query);
  const data = await reports.build(sections);
  await audit.record(req, `export:${format}`, 'report', data.title);
  if (format === 'csv') {
    res.type('text/csv').attachment(`${data.title}.csv`).send(reports.toCsv(data));
  } else if (format === 'pdf') {
    res.type('application/pdf').attachment(`${data.title}.pdf`);
    reports.toPdf(data, res);
  } else {
    res.json(data);
  }
}

module.exports = { overview, flags, report };
