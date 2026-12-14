process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret-that-is-long-enough-for-hs256-signing';
process.env.TEST_DATABASE_URL = process.env.TEST_DATABASE_URL || 'postgresql://localhost:5432/welfare_test';
process.env.GROQ_API_KEY = '';
process.env.SMTP_URL = '';
process.env.REQUIRE_EMAIL_VERIFICATION = 'true';
