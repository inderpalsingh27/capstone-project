# AI-Based Predictive Personnel Stress & Welfare Monitoring System

A web-based, AI-assisted personnel welfare and early-support platform for uniformed-force environments. Academic capstone project, 2026.

> **Status:** Working full-stack prototype (Next.js frontend, Express API, PostgreSQL, Groq).

> **Scope note:** This is an academic prototype using synthetic or self-generated data. It is not a clinical diagnostic tool or an operational surveillance system.

## Problem

Stress, fatigue, sleep and mood changes in demanding, irregular work environments often build up gradually and go unnoticed by conventional administrative processes. This platform gives personnel a voluntary channel to reflect on their wellbeing, and gives welfare teams a view of broader organisational patterns.

## Features

**Personnel**
- Secure login, profile and consent
- Voluntary wellness assessment: stress, sleep, fatigue, mood, energy, workload, overall wellbeing
- Assessment history and trend charts
- AI-generated (Groq), non-clinical observations and recommendations
- AI wellness assistant
- Welfare resources and initiatives

**Welfare Administrator**
- Aggregated, privacy-conscious dashboard with time filters
- Non-clinical pattern flags
- Welfare initiative management
- Summary report export

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | Next.js 15 (static export), React 18, TypeScript, Tailwind CSS |
| Backend | Node.js 20+, Express 4 |
| Database | PostgreSQL 14+ |
| AI | Groq (`openai/gpt-oss-120b`, `whisper-large-v3-turbo`) |
| Auth | Email/password (bcrypt), email verification and reset codes, account lockout, revocable JWTs |

## Run locally

```bash
createdb welfare_dev
createdb welfare_test
```

```bash
cd backend
npm install
cp .env.example .env   # fill in JWT_SECRET, GROQ_API_KEY, DEMO_PASSWORD
npm run seed           # synthetic data and demo accounts
npm run dev            # http://localhost:4000
```

```bash
cd frontend
npm install
npm run dev            # http://localhost:3000
```

New sign-ups and password resets need a 6-digit code. Without `SMTP_URL` the code is printed in the backend terminal.

Demo logins after seeding: `personnel@demo.test` and `admin@demo.test`, password = `DEMO_PASSWORD`.

Tests (`cd backend && npm test`) **wipe** the database named in `TEST_DATABASE_URL`.

## Deploy

1. **Database:** a managed PostgreSQL. The schema is applied automatically at startup. Set `DATABASE_SSL=true` if the provider requires TLS, and enable backups.
2. **API:** build `backend/Dockerfile` (or run `npm ci --omit=dev && npm start`). Set `NODE_ENV=production`, `DATABASE_URL`, a new `JWT_SECRET`, `GROQ_API_KEY`, `SMTP_URL`, `MAIL_FROM`, `CLIENT_ORIGIN` (the frontend URL) and `TRUST_PROXY=1` behind a proxy. Serve it over HTTPS.
3. **First administrator:** `ADMIN_EMAIL=... ADMIN_NAME=... ADMIN_PASSWORD=... npm run create-admin`. Administrators cannot self-register.
4. **Frontend:** `NEXT_PUBLIC_API_URL=https://your-api npm run build`, then publish `frontend/out` to any static host.

Rate limits are held in memory, so run a single API instance or move them to a shared store first.

## Known limits

- Voice tone is inferred from the words spoken (via transcription), not from acoustic features.
- Reminders and notifications are in-app only; there is no email or push.
- No two-factor authentication.
- Crisis detection is keyword-based plus the model's own flag; it can miss things and is not an emergency service.

## Modules

1. Authentication & Authorization
2. Personnel Profile
3. Wellness Assessment
4. Assessment History
5. AI Analysis
6. AI Wellness Assistant
7. Personal Dashboard
8. Admin Dashboard
9. Welfare Initiatives
10. Notifications (optional)
11. Privacy & Audit

## Data Model

`users`, `units`, `wellness_assessments`, `ai_analysis`, `wellness_trends`, `welfare_initiatives`, `notifications`, `audit_logs`

## AI Guardrails

- Output is never presented as a medical or psychological diagnosis
- Output is never used for promotion, discipline, recruitment, security clearance or fitness-for-duty decisions
- No inference of sensitive attributes the user has not provided
- Structured prompts and constrained output formats
- Minimal personal data sent to the AI provider
- Serious safety concerns are directed to human or emergency support

## Privacy & Security

- Voluntary participation and minimal data collection
- Encryption in transit and at rest
- Role-based access control
- Aggregated statistics with minimum group-size thresholds
- Documented retention and deletion rules
- Audit logs for privileged actions

## Roadmap

| Phase | Focus |
| --- | --- |
| 1. Capstone | Auth, assessment, history, charts, AI analysis, assistant, admin dashboard, privacy controls |
| 2. Enhanced Analytics | Long-term trends, configurable thresholds, group analytics |
| 3. Proactive Welfare | Reminders, wellness plans, human follow-up |
| 4. Advanced AI | Multilingual assistant, approved-resource RAG, explainability |
| 5. Enterprise Scale | SSO, organisation hierarchy, high availability, integrations |
