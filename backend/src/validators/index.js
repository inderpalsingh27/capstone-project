const { z } = require('zod');

const name = z.string().trim().min(2).max(80);
const email = z.string().trim().toLowerCase().email().max(200);
// bcrypt only reads the first 72 bytes.
const password = z
  .string()
  .min(8, 'Use at least 8 characters')
  .max(72)
  .regex(/[A-Za-z]/, 'Include at least one letter')
  .regex(/\d/, 'Include at least one number');
const code = z.string().trim().regex(/^\d{6}$/, 'Enter the 6-digit code');
const unitId = z.number().int().positive();
const id = z.string().uuid('Invalid identifier');

module.exports = {
  id,
  register: z.object({
    name,
    email,
    password,
    unitId,
    consent: z.literal(true, { message: 'Consent is required to participate' }),
  }),
  login: z.object({ email, password: z.string().min(1).max(72) }),
  verifyEmail: z.object({ email, code }),
  emailOnly: z.object({ email }),
  resetPassword: z.object({ email, code, password }),
  changePassword: z.object({ currentPassword: z.string().min(1).max(72), newPassword: password }),
  profile: z.object({ name: name.optional(), unitId: unitId.optional(), remindersEnabled: z.boolean().optional() }),
  deleteAccount: z.object({ password: z.string().min(1).max(72) }),
  initiative: z.object({
    title: z.string().trim().min(3).max(120),
    description: z.string().trim().min(3).max(600),
    audience: z.string().trim().min(2).max(80),
    unitId: unitId.nullable().optional(),
  }),
  status: z.object({ status: z.enum(['draft', 'active', 'completed']) }),
  interest: z.object({ interested: z.boolean() }),
  assistant: z.object({
    messages: z
      .array(z.object({ role: z.enum(['user', 'assistant']), content: z.string().trim().min(1).max(1500) }))
      .min(1)
      .max(20)
      .refine((m) => m[m.length - 1].role === 'user', 'The last message must be from the user'),
  }),
  overview: z.object({ weeks: z.enum(['7', '14']).default('14') }),
  report: z.object({
    format: z.enum(['json', 'csv', 'pdf']).default('json'),
    sections: z
      .string()
      .default('trend,flags,initiatives')
      .transform((s) => s.split(','))
      .pipe(z.array(z.enum(['trend', 'flags', 'initiatives'])).min(1)),
  }),
};
