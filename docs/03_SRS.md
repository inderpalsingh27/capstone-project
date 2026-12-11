# Software Requirements Specification (SRS)
## AI-Based Predictive Personnel Stress & Welfare Monitoring System ("Welfare Monitor")

*Prepared following the IEEE 830 / ISO/IEC/IEEE 29148 structure.*

| Item | Detail |
| --- | --- |
| Version | 1.0 |
| Date | 11 December 2026 |
| Project | Academic Capstone Project |
| Prepared by | _(team names)_ |
| Guide | _(guide name)_ |

### Revision History
| Version | Date | Description | Author |
| --- | --- | --- | --- |
| 1.0 | 11 Dec 2026 | Initial SRS | _(team)_ |

---

## 1. Introduction

### 1.1 Purpose
This SRS fully describes the software requirements of Welfare Monitor: functional behaviour, external interfaces, performance, security, quality attributes and constraints. It is intended for the project guide, evaluators, developers and testers.

### 1.2 Document conventions
- Requirement IDs: `FR-x.y` functional (detailed in the FRS, summarised here), `NFR-x` non-functional, `IR-x` interface, `DR-x` data, `C-x` constraint.
- "Shall" = mandatory; "should" = desirable.
- Priority: H / M / L.

### 1.3 Intended audience and reading suggestions
| Reader | Read sections |
| --- | --- |
| Guide / evaluator | 1, 2, 3 summary, 5 |
| Developer | All, especially 3, 4, 6 |
| Tester | 3, 5, 8 |

### 1.4 Product scope
Welfare Monitor is a web-based, AI-assisted early-support platform for uniformed-force personnel. Personnel record voluntary daily check-ins (9 metrics + optional reasons, note and voice tone), receive a 0–100 Wellbeing Score, trends and non-clinical AI observations. Welfare administrators view only anonymised, aggregated patterns (minimum group size 8), manage welfare initiatives and export reports.

**Goals:** early identification of stress patterns, reduced stigma through private self-reflection, data-driven welfare planning.

**Out of scope:** clinical diagnosis, treatment, emergency response, performance evaluation, surveillance, use of real personnel data during the capstone.

### 1.5 Definitions, acronyms and abbreviations
| Term | Meaning |
| --- | --- |
| AI | Artificial Intelligence |
| API | Application Programming Interface |
| JWT | JSON Web Token |
| RBAC | Role-Based Access Control |
| LLM | Large Language Model (Gemini) |
| SPA | Single-Page Application |
| TLS | Transport Layer Security (HTTPS) |
| k-anonymity | Privacy property: every released record is indistinguishable among at least k people (here k = 8) |
| Check-in | One wellness assessment |
| Wellbeing Score | Composite 0–100 score |

### 1.6 References
1. IEEE Std 830-1998, Recommended Practice for Software Requirements Specifications.
2. ISO/IEC/IEEE 29148:2018, Requirements engineering.
3. Next.js, React, Express, PostgreSQL and Google Gemini API official documentation.
4. OWASP Top 10 (web application security).
5. WCAG 2.1 (accessibility guidelines).
6. Project FRS (`docs/02_FRS.md`) and Project Documentation (`docs/01_Project_Documentation.md`).

---

## 2. Overall Description

### 2.1 Product perspective
A new, self-contained system. Three-tier client–server architecture with one external dependency (Google Gemini).

```
[Browser: Next.js SPA] ⇄ HTTPS/JSON ⇄ [Node.js + Express REST API] ⇄ SQL ⇄ [PostgreSQL]
                                              ⇅ HTTPS
                                       [Google Gemini API]
```

### 2.2 Product functions (summary)
1. Authentication, role selection and consent
2. Daily 9-metric wellness check-in with follow-ups
3. Optional voice-note tone analysis
4. Wellbeing Score computation and non-clinical AI observation
5. Personal dashboard: score ring, metric tiles, trend chart, consistency heatmap, history
6. AI wellness assistant (chat)
7. Welfare resources and initiative opt-in
8. Admin aggregated dashboard with pattern flags
9. Welfare initiative lifecycle management
10. Aggregated report generation and export
11. Notifications (optional)
12. Privacy controls and audit logging

### 2.3 User classes and characteristics
| User class | Description | Technical skill | Frequency |
| --- | --- | --- | --- |
| Personnel | Uniformed-force staff, may use mobile, limited time between shifts | Basic smartphone use | Daily, ~2 minutes |
| Welfare Administrator | Welfare officer / counsellor / HR | Moderate computer skill | Weekly |
| System Administrator | Maintains deployment and DB | High | As needed |

### 2.4 Operating environment
- **Client:** latest two versions of Chrome, Edge, Firefox, Safari; desktop (≥ 1024 px) and mobile (≥ 360 px). Microphone needed only for voice note.
- **Server:** Node.js 18+ on Linux; PostgreSQL 14+ (or Supabase).
- **Hosting:** static frontend (Surge / Vercel), backend on Render/Railway or similar.
- **Network:** internet connection over HTTPS.

### 2.5 Design and implementation constraints
| ID | Constraint |
| --- | --- |
| C-1 | Frontend in Next.js 15 + React 18 + TypeScript + Tailwind CSS. |
| C-2 | Backend in Node.js + Express 4 (JavaScript). |
| C-3 | Relational database PostgreSQL. |
| C-4 | AI provider Google Gemini; all calls through one service module. |
| C-5 | Only synthetic / self-generated data during the capstone. |
| C-6 | AI output must never be presented as diagnosis or used for career decisions. |
| C-7 | Aggregates only for groups ≥ 8 personnel. |
| C-8 | Secrets only in environment variables, never in source control. |
| C-9 | Academic timeline and free-tier services (limited AI quota). |

### 2.6 User documentation
User guide within the app (helper text on each question, consent statement), README, this SRS, FRS and project documentation.

### 2.7 Assumptions and dependencies
- Users answer honestly because participation is voluntary and benefits them.
- Gemini API is reachable and within quota; if not, rule-based fallback is used.
- Browsers support MediaRecorder for voice notes; otherwise the step is skipped.
- Organisation provides unit structure for aggregation.

---

## 3. System Features (Functional Requirements)

Detailed requirement statements are in the FRS. Each feature below gives description, priority, stimulus/response and the requirement IDs.

### 3.1 Authentication & Authorisation (H)
**Description:** Secure login with role and consent.
**Stimulus/Response:** User enters credentials and ticks consent → system validates, issues JWT, opens role home screen (Personnel → Dashboard, Admin → Overview).
**Requirements:** FR-1.1 to FR-1.8.

### 3.2 Profile & Consent (M)
**Stimulus/Response:** User edits profile or withdraws consent → system updates record / deletes data.
**Requirements:** FR-2.1 to FR-2.3.

### 3.3 Wellness Check-in (H)
**Description:** 11-step wizard: 9 metrics (1–5), optional voice note, review.
**Stimulus/Response:** User selects a concerning value → follow-up reasons appear. User submits → score computed, entry saved, observation shown.
**Requirements:** FR-3.1 to FR-3.8.

### 3.4 Voice Note (M)
**Stimulus/Response:** User taps mic → recording with timer → stop → analyse → tone label displayed. Permission denied → error message.
**Requirements:** FR-4.1 to FR-4.5.

### 3.5 Wellbeing Score & AI Observation (H)
**Algorithm:**
```
for each metric m:  v'(m) = 6 − v(m) if m ∈ {stress, fatigue, physical} else v(m)
avg       = Σ v'(m) / 9                  (1 ≤ avg ≤ 5)
wellbeing = round(((avg − 1) / 4) × 100) (0 ≤ wellbeing ≤ 100)
concerning(m) = (inverted ∧ v ≥ 4) ∨ (¬inverted ∧ v ≤ 2)
```
**AI pipeline:** build minimal structured prompt → call Gemini → parse JSON `{summary, tags}` → validate → store → display. On failure or unsafe content → rule-based observation. Crisis indicators → human/emergency contacts.
**Requirements:** FR-5.1 to FR-5.9.

### 3.6 Personal Dashboard & History (H)
**Requirements:** FR-6.1 to FR-6.8.

### 3.7 AI Wellness Assistant (M)
**Requirements:** FR-7.1 to FR-7.4.

### 3.8 Resources & Initiative Opt-in (M)
**Requirements:** FR-8.1 to FR-8.3.

### 3.9 Admin Aggregated Dashboard (H)
**Stimulus/Response:** Admin selects range → system returns aggregated trend and flags, suppressing groups < 8.
**Requirements:** FR-9.1 to FR-9.5.

### 3.10 Initiative Management (H)
**State machine:** `draft → active → completed` (cyclic in prototype UI).
**Requirements:** FR-10.1 to FR-10.4.

### 3.11 Reports (M)
**Requirements:** FR-11.1 to FR-11.3.

### 3.12 Notifications (L)
**Requirements:** FR-12.1 to FR-12.3.

### 3.13 Privacy & Audit (H)
**Requirements:** FR-13.1 to FR-13.3.

---

## 4. External Interface Requirements

### 4.1 User interfaces
| ID | Requirement |
| --- | --- |
| IR-1 | Login screen with name/email, role buttons (Personnel / Welfare Admin) and consent checkbox. |
| IR-2 | App shell with collapsible sidebar (desktop), bottom tab bar (mobile), top bar with title, role switch and sign-out. |
| IR-3 | Personnel navigation: Dashboard, Check-in, Assistant, Resources. Admin navigation: Overview, Initiatives, Reports. |
| IR-4 | Calm visual style: Quicksand font, light background, rounded cards, brand colour accents. |
| IR-5 | Screen transitions and micro-animations shall be disabled when the OS "reduce motion" setting is on. |
| IR-6 | Every interactive icon button shall have an accessible label. |

### 4.2 Hardware interfaces
| ID | Requirement |
| --- | --- |
| IR-7 | Microphone (optional) accessed through the browser `getUserMedia` API with user permission. |

### 4.3 Software interfaces
| ID | Interface | Details |
| --- | --- | --- |
| IR-8 | PostgreSQL | via `pg` driver, connection string `DATABASE_URL` |
| IR-9 | Google Gemini API | HTTPS, key `GEMINI_API_KEY`, JSON output mode |
| IR-10 | Browser MediaRecorder API | audio/webm clip capture |
| IR-11 | localStorage | stores UI preference (sidebar collapsed) only, no personal data |

### 4.4 Communication interfaces
| ID | Requirement |
| --- | --- |
| IR-12 | All client–server traffic shall use HTTPS (TLS 1.2+). |
| IR-13 | REST API under `/api`, JSON request/response bodies, `Authorization: Bearer <JWT>` header. |
| IR-14 | CORS allowed only from the configured `CLIENT_ORIGIN`. |
| IR-15 | Errors returned as `{ "error": "<message>" }` with correct HTTP status (400, 401, 403, 404, 500). |

### 4.5 API summary
| Method | Endpoint | Role |
| --- | --- | --- |
| GET | /health | public |
| POST | /api/auth/register, /api/auth/login, /api/auth/logout | public / any |
| GET, PUT, DELETE | /api/users/me | personnel |
| POST, GET | /api/assessments, /api/assessments/:id | personnel |
| POST | /api/ai/analyze/:assessmentId, /api/ai/assistant | personnel |
| GET | /api/dashboard/me | personnel |
| GET | /api/admin/overview, /api/admin/flags, /api/admin/reports | welfare_admin |
| GET, POST, PUT, PATCH, DELETE | /api/initiatives[/:id][/status] | GET any, write admin |
| POST | /api/initiatives/:id/interest | personnel |
| GET, PATCH | /api/notifications[/:id/read] | any |

---

## 5. Non-Functional Requirements

### 5.1 Performance
| ID | Requirement |
| --- | --- |
| NFR-1 | Pages shall load (first contentful paint) within 2.5 s on a 4G connection. |
| NFR-2 | Non-AI API responses shall complete within 500 ms at the 95th percentile. |
| NFR-3 | AI observation shall return within 8 s; otherwise the rule-based fallback is shown. |
| NFR-4 | The system shall support at least 500 concurrent users in the capstone deployment. |
| NFR-5 | A full check-in shall be completable in under 2 minutes. |

### 5.2 Safety
| ID | Requirement |
| --- | --- |
| NFR-6 | The system shall display a non-clinical disclaimer on observations and the assistant. |
| NFR-7 | Crisis indicators shall route the user to human / emergency support. |
| NFR-8 | AI shall never produce diagnoses, medication advice or career judgements. |

### 5.3 Security
| ID | Requirement |
| --- | --- |
| NFR-9 | Passwords shall be hashed with bcrypt (cost ≥ 10). |
| NFR-10 | JWTs shall be signed with a secret from the environment and expire (default 7 days). |
| NFR-11 | RBAC shall be enforced on the server for every protected endpoint. |
| NFR-12 | HTTP security headers shall be set (helmet). |
| NFR-13 | All inputs shall be validated server-side; SQL shall use parameterised queries. |
| NFR-14 | Data shall be encrypted in transit (TLS) and at rest (DB encryption). |
| NFR-15 | Admin actions shall be written to an audit log. |
| NFR-16 | The system shall address the OWASP Top 10 risks. |

### 5.4 Privacy
| ID | Requirement |
| --- | --- |
| NFR-17 | Participation shall be voluntary with explicit, recorded consent. |
| NFR-18 | Aggregates shall be released only for groups ≥ 8 (k-anonymity, configurable). |
| NFR-19 | Only minimal, de-identified data shall be sent to the AI provider. |
| NFR-20 | Voice clips shall be analysed for tone only; no transcript stored; raw audio not retained after analysis. |
| NFR-21 | Users can delete their data; a documented retention period applies. |

### 5.5 Software quality attributes
| ID | Attribute | Requirement |
| --- | --- | --- |
| NFR-22 | Usability | New users shall complete a first check-in without help; one question per screen; plain language. |
| NFR-23 | Accessibility | Meet WCAG 2.1 AA: contrast, keyboard navigation, ARIA labels, reduced motion. |
| NFR-24 | Responsiveness | Layout works from 360 px mobile to desktop. |
| NFR-25 | Reliability | 99% availability during evaluation; AI failure shall not block check-in. |
| NFR-26 | Maintainability | Modular layers (routes / controllers / services / models); TypeScript on frontend; ESLint. |
| NFR-27 | Portability | Runs on any Node 18+ host and any PostgreSQL 14+ instance. |
| NFR-28 | Scalability | Stateless API (JWT) allows horizontal scaling. |
| NFR-29 | Testability | Core functions (score, analysis, validators, aggregation) unit-testable with Jest; API with Supertest. |

---

## 6. Data Requirements

### 6.1 Logical data model
| Entity | Attributes |
| --- | --- |
| units | id PK, name, description, created_at |
| users | id PK (UUID), name, email UNIQUE, password_hash, role ENUM(personnel, welfare_admin), unit_id FK, consent_given BOOL, consent_at, created_at |
| wellness_assessments | id PK, user_id FK, date, stress…physical SMALLINT CHECK 1–5, wellbeing SMALLINT CHECK 0–100, details JSONB, voice_tone, created_at; UNIQUE(user_id, date) optional |
| ai_analysis | id PK, assessment_id FK UNIQUE, summary TEXT, tags TEXT[], model, prompt_version, created_at |
| wellness_trends | id PK, scope (user/unit), scope_id, period_start, period_end, avg_wellbeing, metric_avgs JSONB |
| welfare_initiatives | id PK, title, description, status ENUM(draft, active, completed), audience, unit_id FK NULL, created_by FK, created_at, updated_at |
| initiative_interest | user_id FK, initiative_id FK, created_at; PK(user_id, initiative_id) |
| notifications | id PK, user_id FK, type, message, read BOOL, created_at |
| audit_logs | id PK, actor_id FK, action, entity, entity_id, ip, created_at |

### 6.2 Data requirements
| ID | Requirement |
| --- | --- |
| DR-1 | Metric values stored as integers 1–5 with DB CHECK constraints. |
| DR-2 | Each assessment linked to exactly one user; each AI analysis to exactly one assessment. |
| DR-3 | Aggregation queries shall use `HAVING COUNT(DISTINCT user_id) >= 8`. |
| DR-4 | Timestamps stored in UTC. |
| DR-5 | Daily database backups retained 7 days. |

### 6.3 Sample aggregation query
```sql
SELECT u.unit_id,
       date_trunc('week', a.date)      AS week,
       ROUND(AVG(a.wellbeing))         AS avg_wellbeing,
       COUNT(DISTINCT a.user_id)       AS group_size
FROM wellness_assessments a
JOIN users u ON u.id = a.user_id
WHERE a.date >= now() - interval '14 weeks'
GROUP BY u.unit_id, week
HAVING COUNT(DISTINCT a.user_id) >= 8;
```

---

## 7. System Models

### 7.1 Check-in sequence
```
Personnel     Frontend           API             DB          Gemini
   │ answer 9 Qs │                │               │             │
   │────────────▶│ POST /assessments (JWT)        │             │
   │             │───────────────▶│ validate+auth │             │
   │             │                │ compute score │             │
   │             │                │──INSERT──────▶│             │
   │             │                │──prompt (de-identified)────▶│
   │             │                │◀──JSON {summary,tags}───────│
   │             │                │ validate / fallback         │
   │             │                │──INSERT ai_analysis─▶│      │
   │             │◀──201 {wellbeing, analysis}           │      │
   │◀── result ──│                │               │             │
```

### 7.2 Initiative state diagram
```
 [draft] ──activate──▶ [active] ──complete──▶ [completed]
    ▲                                              │
    └──────────────── reopen (admin) ──────────────┘
```

### 7.3 Voice note state diagram
```
idle ─tap─▶ recording ─stop─▶ recorded ─analyse─▶ analyzing ─▶ done
  ▲             │                  │                            │
  └── error ◀───┘ (no permission)  └────────── re-record ◀──────┘
```

### 7.4 Level-0 DFD (context)
```
           check-in, messages                    aggregated view, initiatives, reports
Personnel ─────────────────▶ ┌───────────────┐ ◀──────────────────────── Welfare Admin
          ◀───────────────── │ Welfare       │ ────────────────────────▶
           score, trend,     │ Monitor       │   KPIs, flags, report files
           observation       └──────┬────────┘
                                    │ de-identified prompt ⇄ observation JSON
                               Gemini API
```

---

## 8. Verification (Acceptance Criteria)

| ID | Test | Expected result | Covers |
| --- | --- | --- | --- |
| AT-1 | Login with consent unticked | Continue buttons disabled | FR-1.3 |
| AT-2 | Personnel calls `/api/admin/overview` | 403 Forbidden | FR-1.6, NFR-11 |
| AT-3 | Request without token | 401 Unauthorized | FR-1.6 |
| AT-4 | Submit all metrics = 3 | Wellbeing = 50 | FR-5.1 |
| AT-5 | Normal metrics 5, inverted 1 | Wellbeing = 100 | FR-5.1 |
| AT-6 | Stress = 5 | Follow-up prompt; "Stress" tag in observation | FR-3.5, FR-5.5 |
| AT-7 | Score = 0 or 6 or 2.5 sent to API | 400 Bad Request | FR-3.8 |
| AT-8 | Gemini unreachable | Rule-based observation within 8 s | FR-5.8, NFR-3 |
| AT-9 | Unit with 5 participants | Not shown in admin view | FR-9.4, NFR-18 |
| AT-10 | Mic permission denied | Error message, user can continue | FR-4.5 |
| AT-11 | Admin activates draft initiative | Status active; visible to personnel | FR-10.3, FR-8.1 |
| AT-12 | OS reduce-motion on | No animations play | IR-5 |
| AT-13 | Open on 375 px phone | Bottom tab bar, no horizontal scroll | NFR-24 |
| AT-14 | Observation text | Contains no diagnosis wording | FR-5.6, NFR-8 |

---

## 9. Appendices

### Appendix A: Current implementation status (Dec 2026)
- **Done:** complete responsive frontend (8 screens), check-in wizard with follow-ups, real voice recording, score algorithm, rule-based observation, dashboard visualisations, admin overview/initiatives/reports with mock data, static deployment at welfare-monitor-capstone.surge.sh.
- **Scaffolded:** Express backend with security middleware, 8 module routes, controllers/models/services/validators structure.
- **Planned:** PostgreSQL schema, JWT auth and RBAC, Gemini integration, aggregation service, report export, notifications, audit logging, automated tests.

### Appendix B: Risks
| Risk | Mitigation |
| --- | --- |
| AI produces unsafe or clinical text | Prompt constraints, output validation, fallback, crisis routing |
| Re-identification from small groups | Minimum group size 8, configurable |
| Low participation / dishonest answers | Voluntary, personal-benefit design, no career impact |
| AI API quota / downtime | Rule-based fallback, timeouts |
| Data breach | Encryption, RBAC, hashing, audit logs, secrets in env |

### Appendix C: Glossary of metrics
Stress, Sleep, Fatigue, Mood, Energy, Workload, Focus, Social connection, Physical tension: each self-rated 1 (low) to 5 (high); Stress, Fatigue, Physical tension are inverted in scoring.
