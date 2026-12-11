# Functional Requirements Specification (FRS)
## AI-Based Predictive Personnel Stress & Welfare Monitoring System ("Welfare Monitor")

| Item | Detail |
| --- | --- |
| Document | Functional Requirements Specification |
| Version | 1.0 |
| Date | 11 December 2026 |
| Project | Academic Capstone Project |
| Prepared by | _(team names)_ |
| Approved by | _(guide name)_ |

> **FRS vs SRS (samajhne ke liye):** FRS batata hai **system kya karega** (features, inputs, outputs, business rules), user ke point of view se. SRS poora technical contract hai: functional + non-functional requirements, interfaces, constraints, design. FRS is the "what", SRS is the "what + how well + under which constraints".

---

## 1. Introduction

### 1.1 Purpose
This document lists every function the Welfare Monitor system must perform, so that developers, testers and evaluators share one clear understanding of the expected behaviour.

### 1.2 Scope
Welfare Monitor is a web application in which personnel of uniformed forces voluntarily record daily wellness check-ins and receive non-clinical, AI-assisted observations, while welfare administrators view anonymised, aggregated patterns and manage welfare initiatives.

### 1.3 Definitions

| Term | Meaning |
| --- | --- |
| Personnel | End user who submits check-ins |
| Welfare Admin | Welfare officer who views aggregated data and manages initiatives |
| Check-in / Assessment | One daily submission of 9 metric scores (+ optional details and voice note) |
| Metric | Stress, Sleep, Fatigue, Mood, Energy, Workload, Focus, Social connection, Physical tension |
| Inverted metric | Metric where a high value is unfavourable (Stress, Fatigue, Physical tension) |
| Wellbeing Score | Composite 0–100 score computed from the 9 metrics |
| Concerning reading | Normal metric ≤ 2 or inverted metric ≥ 4 |
| Pattern flag | Non-clinical alert on a unit-level trend |
| Minimum group size | Smallest group (8) for which aggregated data may be shown |
| Initiative | A welfare program (workshop, peer circle, review) |

### 1.4 Priority legend
**H** = High (must have for capstone), **M** = Medium (should have), **L** = Low (nice to have).

---

## 2. User Roles and Permissions

| Function | Personnel | Welfare Admin |
| --- | :---: | :---: |
| Register / Login / Logout | ✔ | ✔ |
| Give / withdraw consent | ✔ | — |
| Submit check-in | ✔ | — |
| View own dashboard & history | ✔ | — |
| View AI observation | ✔ | — |
| Use AI assistant | ✔ | — |
| View resources / opt in to initiatives | ✔ | — |
| View aggregated overview & pattern flags | — | ✔ |
| Create / edit / change status of initiatives | — | ✔ |
| Generate / export reports | — | ✔ |
| View individual personnel data | ✘ | ✘ (never) |

---

## 3. Functional Requirements

### Module 1: Authentication & Authorisation

| ID | Requirement | Priority |
| --- | --- | --- |
| FR-1.1 | The system shall allow a new user to register with name, email, password and unit. | H |
| FR-1.2 | The system shall allow a registered user to log in with email and password and issue a session token (JWT). | H |
| FR-1.3 | The system shall require the user to accept a voluntary-participation consent statement before first use; the Continue button shall be disabled while consent is not given. | H |
| FR-1.4 | The system shall assign each user exactly one role: `personnel` or `welfare_admin`. | H |
| FR-1.5 | The system shall show navigation and screens according to the user's role. | H |
| FR-1.6 | The system shall deny access to admin functions for personnel (HTTP 403) and to any protected function without a valid token (HTTP 401). | H |
| FR-1.7 | The system shall allow the user to sign out, ending the session. | H |
| FR-1.8 | The system shall expire sessions after a configured period (default 7 days). | M |

### Module 2: Personnel Profile & Consent

| ID | Requirement | Priority |
| --- | --- | --- |
| FR-2.1 | The system shall let personnel view and edit their name and unit. | M |
| FR-2.2 | The system shall record the date and time consent was given. | H |
| FR-2.3 | The system shall let personnel withdraw consent and request deletion of all their data. | M |

### Module 3: Wellness Assessment (Check-in)

| ID | Requirement | Priority |
| --- | --- | --- |
| FR-3.1 | The system shall present the 9 metrics one question per step, each with a helper question. | H |
| FR-3.2 | The system shall accept each metric as an integer from 1 to 5 (default 3). | H |
| FR-3.3 | The system shall show a progress bar and percentage across all steps (9 questions + voice + review = 11 steps). | M |
| FR-3.4 | The system shall allow Back and Next navigation between steps without losing answers. | H |
| FR-3.5 | When a reading is concerning, the system shall display a follow-up prompt with reason chips (Workload, Sleep, Personal, Health, Team, Other) and an optional free-text note. | H |
| FR-3.6 | The system shall display a review step summarising all answers before submission. | H |
| FR-3.7 | On submission the system shall compute the Wellbeing Score (FR-5.1), store the assessment with today's date, and add it to the user's history. | H |
| FR-3.8 | The system shall reject any score outside 1–5 or non-integer with a validation error. | H |

### Module 4: Voice Note

| ID | Requirement | Priority |
| --- | --- | --- |
| FR-4.1 | The system shall offer an optional voice-note step that the user may skip. | M |
| FR-4.2 | The system shall record audio through the browser microphone, showing a live timer while recording. | M |
| FR-4.3 | The system shall let the user play back, analyse, or re-record the clip. | M |
| FR-4.4 | The system shall analyse tone only and return one label (Calm and steady / A little tense / Tired / Upbeat) with a short note. No transcript shall be stored. | M |
| FR-4.5 | The system shall show a clear message if the browser does not support recording or microphone permission is denied. | M |

### Module 5: Wellbeing Score & AI Analysis

| ID | Requirement | Priority |
| --- | --- | --- |
| FR-5.1 | The system shall compute Wellbeing = round(((avg − 1) / 4) × 100), where avg is the mean of the 9 metrics after converting inverted metrics to (6 − value). | H |
| FR-5.2 | The system shall identify concerning readings (normal ≤ 2, inverted ≥ 4). | H |
| FR-5.3 | The system shall generate a plain-language observation (`summary`) and `tags` for every submitted check-in. | H |
| FR-5.4 | If no reading is concerning, the observation shall state that readings are in a steady, healthy range. | H |
| FR-5.5 | If readings are concerning, the observation shall name them, offer a gentle self-care suggestion, include the user's chosen reasons/note and voice tone, and suggest welfare resources if it continues. | H |
| FR-5.6 | Every observation shall state or imply it is non-clinical and not a diagnosis. | H |
| FR-5.7 | The system shall use Google Gemini for the observation, sending only scores, reason tags, note and tone (no identity data). | H |
| FR-5.8 | The system shall validate AI output and fall back to the rule-based observation if output is missing, malformed, or contains forbidden content. | H |
| FR-5.9 | If the note contains crisis/self-harm indicators, the system shall show human and emergency support contacts instead of an AI response. | H |

### Module 6: Personal Dashboard & History

| ID | Requirement | Priority |
| --- | --- | --- |
| FR-6.1 | The dashboard shall greet the user by name according to time of day. | L |
| FR-6.2 | The dashboard shall show the latest Wellbeing Score as a ring indicator. | H |
| FR-6.3 | The dashboard shall show a tile per metric with the latest value and a small trend (sparkline). | M |
| FR-6.4 | The dashboard shall show a Wellbeing Trend chart over time, expandable into a larger view. | H |
| FR-6.5 | The dashboard shall show a check-in consistency heatmap for the last 10 weeks. | M |
| FR-6.6 | The dashboard shall list recent check-ins with date and score. | H |
| FR-6.7 | The dashboard shall show the latest AI observation after a check-in. | H |
| FR-6.8 | The system shall let the user filter history by date range. | M |

### Module 7: AI Wellness Assistant

| ID | Requirement | Priority |
| --- | --- | --- |
| FR-7.1 | The system shall provide a chat interface with an opening message explaining it is non-clinical. | M |
| FR-7.2 | The system shall reply to user messages with supportive, non-clinical guidance (e.g. sleep routine, breathing exercise) and show a typing indicator while waiting. | M |
| FR-7.3 | The assistant shall point to welfare resources or human contacts for serious concerns. | H |
| FR-7.4 | The assistant shall not provide diagnosis, medication advice, or career judgements. | H |

### Module 8: Resources & Initiatives (Personnel)

| ID | Requirement | Priority |
| --- | --- | --- |
| FR-8.1 | The system shall list welfare initiatives with status `active` or `completed` (never `draft`) to personnel. | M |
| FR-8.2 | Each initiative card shall show title, description, audience and status. | M |
| FR-8.3 | Personnel shall be able to mark "I'm interested" on active initiatives and undo it. | M |

### Module 9: Admin Dashboard

| ID | Requirement | Priority |
| --- | --- | --- |
| FR-9.1 | The admin overview shall display participating personnel count, organisation wellbeing score and the minimum group size. | H |
| FR-9.2 | The admin overview shall display the organisation-wide aggregated wellbeing trend with a range filter (7 weeks / 14 weeks). | H |
| FR-9.3 | The system shall display non-clinical pattern flags showing unit, group size, metric, direction (↑/↓) and a note. | H |
| FR-9.4 | The system shall never show any figure for a group smaller than the minimum group size (default 8). | H |
| FR-9.5 | The system shall never show individual identities or individual scores to admins. | H |

### Module 10: Welfare Initiative Management

| ID | Requirement | Priority |
| --- | --- | --- |
| FR-10.1 | Admins shall be able to create an initiative with title, description, audience and (optional) target unit. | H |
| FR-10.2 | Admins shall be able to edit and delete initiatives. | M |
| FR-10.3 | Admins shall be able to move an initiative through the lifecycle draft → active → completed. | H |
| FR-10.4 | Admins shall see how many personnel expressed interest in each initiative (count only). | L |

### Module 11: Reports

| ID | Requirement | Priority |
| --- | --- | --- |
| FR-11.1 | Admins shall select report sections: composite wellbeing trend, pattern flags, initiative status summary. | M |
| FR-11.2 | The system shall generate a quarterly summary report containing only aggregated data. | M |
| FR-11.3 | The system shall export reports as PDF and CSV. | L |

### Module 12: Notifications (optional)

| ID | Requirement | Priority |
| --- | --- | --- |
| FR-12.1 | The system shall send a daily check-in reminder to personnel who opted in. | L |
| FR-12.2 | The system shall notify personnel when a new initiative relevant to them becomes active. | L |
| FR-12.3 | Users shall be able to mark notifications as read. | L |

### Module 13: Privacy & Audit

| ID | Requirement | Priority |
| --- | --- | --- |
| FR-13.1 | The system shall log every privileged (admin) action with actor, action, entity and time. | H |
| FR-13.2 | The system shall delete a user's assessments and analyses when they request deletion. | M |
| FR-13.3 | The system shall apply a documented data-retention period after which raw check-ins are deleted or anonymised. | M |

---

## 4. Use Cases

### UC-01: Submit daily check-in
| Field | Detail |
| --- | --- |
| Actor | Personnel |
| Precondition | Logged in, consent given |
| Main flow | 1. Opens Check-in. 2. Answers 9 questions. 3. Fills follow-up for any concerning reading. 4. (Optional) records and analyses voice note. 5. Reviews answers. 6. Submits. 7. System computes score, generates observation, stores entry. 8. Result shown; returns to dashboard. |
| Alternate flow | 4a. Mic denied → error message, user continues without voice. 7a. AI unavailable → rule-based observation. |
| Postcondition | New entry appears in history and trend. |

### UC-02: View personal dashboard
Actor: Personnel. Flow: opens Dashboard → sees score ring, tiles, trend, heatmap, recent check-ins, last observation; may expand trend chart.

### UC-03: Chat with assistant
Actor: Personnel. Flow: types message → typing indicator → non-clinical reply. Alternate: crisis keywords → human/emergency contacts shown.

### UC-04: Review organisation patterns
Actor: Welfare Admin. Flow: opens Overview → selects 7/14-week range → reviews flags. Rule: groups < 8 hidden.

### UC-05: Manage initiative
Actor: Welfare Admin. Flow: creates initiative (draft) → activates it → marks completed. Personnel see it from "active".

### UC-06: Generate report
Actor: Welfare Admin. Flow: selects sections → Generate → system compiles aggregated figures → report ready / downloaded.

### Use-case diagram (text)
```
        ┌──────────── Welfare Monitor ────────────┐
        │  (Login/Consent)                        │
Personnel ─── (Submit Check-in) ──<<include>>── (Compute Score & AI Observation)
        │  (Record Voice Note) <<extend>> Check-in │
        │  (View Dashboard/History)               │
        │  (Chat with Assistant)                  │
        │  (Opt in to Initiative)                 │
Welfare Admin ─ (View Aggregated Overview)        │
        │  (Manage Initiatives)                   │
        │  (Generate Report)                      │
        └─────────────────────────────────────────┘
                     │
               Gemini API (external actor)
```

---

## 5. Business Rules

| ID | Rule |
| --- | --- |
| BR-1 | Participation is voluntary; no consent = no access. |
| BR-2 | Each metric is an integer 1–5. |
| BR-3 | Stress, Fatigue and Physical tension are inverted when computing the score. |
| BR-4 | Wellbeing Score range is 0–100. |
| BR-5 | Aggregated data is shown only for groups of ≥ 8 people. |
| BR-6 | Admins never see individual data. |
| BR-7 | AI output is non-clinical and never used for promotion, discipline, recruitment, security clearance or fitness-for-duty decisions. |
| BR-8 | Draft initiatives are invisible to personnel. |
| BR-9 | Voice is analysed for tone only; no transcript is stored. |

---

## 6. Inputs and Outputs Summary

| Function | Input | Output |
| --- | --- | --- |
| Login | name/email, password, role, consent | JWT, role-based home screen |
| Check-in | 9 scores, reasons, note, voice clip | Wellbeing score, observation, tags |
| Dashboard | user id, date range | Ring, tiles, trend, heatmap, list |
| Assistant | text message | Reply text |
| Admin overview | range (7/14 weeks) | KPIs, trend bars, flags |
| Initiative | title, description, audience, status | Updated initiative list |
| Report | selected sections, format | PDF/CSV summary |

---

## 7. Implementation Traceability (current prototype)

| Requirement group | Prototype status |
| --- | --- |
| FR-1.3, 1.4, 1.5, 1.7 | Implemented in UI (client-side) |
| FR-1.1, 1.2, 1.6, 1.8 | Planned (backend) |
| FR-3.1 – 3.7 | Implemented |
| FR-4.1 – 4.5 | Implemented (tone simulated) |
| FR-5.1 – 5.6 | Implemented (rule-based) |
| FR-5.7 – 5.9 | Planned (Gemini) |
| FR-6.1 – 6.7 | Implemented |
| FR-7.x, FR-8.x | UI built, hidden as "Coming soon" |
| FR-9.1 – 9.3 | Implemented with mock data |
| FR-10.3 | Implemented |
| FR-11.1 – 11.2 | Implemented (simulated) |
| FR-12.x, FR-13.x | Planned |
