# AI-Based Predictive Personnel Stress & Welfare Monitoring System

A web-based, AI-assisted personnel welfare and early-support platform for uniformed-force environments. Academic capstone project, 2026.

> **Status:** Planning. The features and stack below describe what will be built.

> **Scope note:** This is an academic prototype using synthetic or self-generated data. It is not a clinical diagnostic tool or an operational surveillance system.

## Problem

Stress, fatigue, sleep and mood changes in demanding, irregular work environments often build up gradually and go unnoticed by conventional administrative processes. This platform gives personnel a voluntary channel to reflect on their wellbeing, and gives welfare teams a view of broader organisational patterns.

## Features

**Personnel**
- Secure login, profile and consent
- Voluntary wellness assessment: stress, sleep, fatigue, mood, energy, workload, overall wellbeing
- Assessment history and trend charts
- Gemini-powered, non-clinical observations and recommendations
- AI wellness assistant
- Welfare resources and initiatives

**Welfare Administrator**
- Aggregated, privacy-conscious dashboard with time filters
- Non-clinical pattern flags
- Welfare initiative management
- Summary report export

## Planned Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React / Next.js |
| Backend | Node.js (Express) or Next.js API routes |
| Database | PostgreSQL / Supabase |
| AI | Google Gemini API |
| Charts | Chart.js / Recharts |
| Auth | JWT / Supabase Auth |
| Deployment | Vercel + managed backend/database |

## Architecture

```
Personnel -> Assessment UI -> Backend API -> Database -> Gemini -> Validated Result -> Personal Dashboard
Database  -> Aggregation Layer -> Admin Dashboard -> Welfare Insights / Initiatives
```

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
| 1. Capstone | Auth, assessment, history, charts, Gemini analysis, assistant, admin dashboard, privacy controls |
| 2. Enhanced Analytics | Long-term trends, configurable thresholds, group analytics |
| 3. Proactive Welfare | Reminders, wellness plans, human follow-up |
| 4. Advanced AI | Multilingual assistant, approved-resource RAG, explainability |
| 5. Enterprise Scale | SSO, organisation hierarchy, high availability, integrations |
