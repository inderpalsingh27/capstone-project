require('dotenv').config({ quiet: true });

const isProd = process.env.NODE_ENV === 'production';
const isTest = process.env.NODE_ENV === 'test';

function parseContacts(raw) {
  return String(raw)
    .split(';')
    .map((part) => part.split('|').map((s) => s.trim()))
    .filter(([name, phone]) => name && phone)
    .map(([name, phone]) => ({ name, phone }));
}

const env = {
  isProd,
  isTest,
  port: Number(process.env.PORT) || 4000,
  databaseUrl: isTest ? process.env.TEST_DATABASE_URL : process.env.DATABASE_URL,
  databaseSsl: process.env.DATABASE_SSL === 'true',
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  groqApiKey: process.env.GROQ_API_KEY || '',
  groqModel: process.env.GROQ_MODEL || 'openai/gpt-oss-120b',
  groqSttModel: process.env.GROQ_STT_MODEL || 'whisper-large-v3-turbo',
  clientOrigins: (process.env.CLIENT_ORIGIN || 'http://localhost:3000').split(',').map((s) => s.trim()),
  trustProxy: Number(process.env.TRUST_PROXY) || 0,
  // k-anonymity floor: can be raised by configuration, never lowered below 8.
  minGroupSize: Math.max(8, Number(process.env.MIN_GROUP_SIZE) || 8),
  smtpUrl: process.env.SMTP_URL || '',
  mailFrom: process.env.MAIL_FROM || 'Welfare Monitor <no-reply@localhost>',
  requireEmailVerification: process.env.REQUIRE_EMAIL_VERIFICATION !== 'false',
  retentionDays: Number(process.env.RETENTION_DAYS) || 365,
  supportContacts: parseContacts(
    process.env.SUPPORT_CONTACTS || 'Tele-MANAS (24x7 mental health helpline)|14416;Emergency services|112',
  ),
};

const problems = [];
if (!env.databaseUrl) problems.push(isTest ? 'TEST_DATABASE_URL is required' : 'DATABASE_URL is required');
if (!env.jwtSecret || env.jwtSecret.length < 32) problems.push('JWT_SECRET must be at least 32 characters');
if (isProd && !env.smtpUrl) problems.push('SMTP_URL is required in production (verification and password reset)');
if (problems.length) throw new Error(`Invalid configuration: ${problems.join('; ')}`);
if (!env.groqApiKey && !isTest) console.warn('GROQ_API_KEY is not set: AI features will use rule-based fallbacks.');

module.exports = env;
