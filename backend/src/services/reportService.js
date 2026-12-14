const PDFDocument = require('pdfkit');
const aggregation = require('./aggregationService');
const { query } = require('../config/db');

async function build(sections) {
  const now = new Date();
  const report = {
    title: `Q${Math.floor(now.getUTCMonth() / 3) + 1}-${now.getUTCFullYear()}-wellbeing-summary`,
    generatedAt: now.toISOString(),
    sections: {},
  };
  const overview = await aggregation.overview(14);
  report.minGroupSize = overview.minGroupSize;
  if (sections.includes('trend')) report.sections.trend = overview.trend;
  if (sections.includes('flags')) report.sections.flags = await aggregation.patternFlags();
  if (sections.includes('initiatives')) {
    const { rows } = await query('SELECT status, COUNT(*)::int AS count FROM welfare_initiatives GROUP BY status ORDER BY status');
    report.sections.initiatives = rows;
  }
  return report;
}

// Quote every cell and neutralise spreadsheet formula injection.
function cell(value) {
  let s = String(value ?? '');
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

function rowsFor(report) {
  const { trend, flags, initiatives } = report.sections;
  const blocks = [];
  if (trend) blocks.push(['Composite wellbeing trend', ['Week of', 'Score', 'Group size'], trend.map((t) => [t.label, t.value, t.groupSize])]);
  if (flags) blocks.push(['Non-clinical pattern flags', ['Unit', 'Metric', 'Change', 'Group size'], flags.map((f) => [f.unit, f.metric, f.note, f.groupSize])]);
  if (initiatives) blocks.push(['Initiative status summary', ['Status', 'Count'], initiatives.map((i) => [i.status, i.count])]);
  return blocks;
}

function toCsv(report) {
  const lines = [[report.title], [`Aggregated data only. Minimum group size: ${report.minGroupSize}`]];
  for (const [heading, header, rows] of rowsFor(report)) {
    lines.push([], [heading], header, ...(rows.length ? rows : [['No data meets the minimum group size']]));
  }
  return lines.map((l) => l.map(cell).join(',')).join('\r\n');
}

function toPdf(report, stream) {
  const doc = new PDFDocument({ margin: 50 });
  doc.pipe(stream);
  doc.fontSize(18).text('Quarterly wellbeing summary');
  doc.fontSize(9).fillColor('#666').text(`${report.title} · generated ${report.generatedAt.slice(0, 10)}`);
  doc.text(`Aggregated data only. Minimum group size: ${report.minGroupSize}. Not a clinical assessment.`);
  // The built-in PDF fonts have no glyph for some punctuation.
  const plain = (v) => String(v).replace(/—/g, '-');
  for (const [heading, header, rows] of rowsFor(report)) {
    doc.moveDown(1.2).fillColor('#246B4E').fontSize(13).text(heading);
    doc.moveDown(0.3).fillColor('#000').fontSize(10);
    if (!rows.length) doc.text('No data meets the minimum group size.');
    for (const row of rows) doc.text(row.map((v, i) => `${header[i]}: ${plain(v)}`).join('   |   '));
  }
  doc.end();
}

module.exports = { build, toCsv, toPdf };
