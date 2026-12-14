const nodemailer = require('nodemailer');
const env = require('../config/env');

const transport = env.smtpUrl ? nodemailer.createTransport(env.smtpUrl) : null;
const outbox = []; // inspected by tests only

const SUBJECTS = { verify: 'Verify your Welfare Monitor email', reset: 'Reset your Welfare Monitor password' };

async function sendCode(to, purpose, code, minutes) {
  if (env.isTest) return void outbox.push({ to, purpose, code });
  if (!transport) {
    // Development convenience. Production refuses to start without SMTP_URL.
    console.log(`\n  [dev mail] ${SUBJECTS[purpose]} -> ${to}: code ${code} (valid ${minutes} minutes)\n`);
    return;
  }
  await transport.sendMail({
    from: env.mailFrom,
    to,
    subject: SUBJECTS[purpose],
    text: `Your code is ${code}. It is valid for ${minutes} minutes. If you did not request it, ignore this email.`,
  });
}

module.exports = { sendCode, outbox };
