# Project Documentation
## AI-Based Predictive Personnel Stress & Welfare Monitoring System ("Welfare Monitor")

| Item | Detail |
| --- | --- |
| Project type | Academic Capstone Project, 2026 |
| Product name | Welfare Monitor |
| Domain | Health-tech / HR-tech / Welfare analytics for uniformed forces |
| Live prototype | https://welfare-monitor-capstone.surge.sh |
| Team / Guide | _(fill in names, roll numbers, guide name)_ |
| Version of this document | 1.0 (11 Dec 2026) |

---

## Table of Contents

**Part A: Non-Technical (for anyone to understand)**
1. Project in one line
2. The problem
3. The solution
4. Who uses it (users / roles)
5. How the app works: a user's journey
6. What makes it different
7. Ethics, privacy and limits

**Part B: Technical**
8. Technology stack
9. System architecture
10. Folder structure
11. Frontend: screens and components
12. Core logic: the wellbeing score and the analysis
13. Voice-note feature
14. Backend: API design
15. Database design
16. AI (Gemini) integration design
17. Security design
18. Deployment
19. How to run the project
20. Current implementation status (honest)
21. Testing
22. Future scope / roadmap

**Part C: Presentation Guide (Hinglish)**
23. Sir ke saamne kaise present karein: slide-by-slide flow
24. Live demo script
25. Viva questions and answers

---

# PART A: NON-TECHNICAL

## 1. Project in one line

A website where personnel (soldiers, police, paramilitary, any uniformed-force staff) can voluntarily record how they feel every day, see their own wellbeing trend, and get gentle non-clinical suggestions; while welfare officers see only **group-level, anonymised** patterns, so they can start support programs early.

## 2. The problem

- People in uniformed forces work long, irregular shifts under high pressure.
- Stress, poor sleep, fatigue and low mood **build up slowly** and usually go unnoticed until they become serious (burnout, health issues, conflicts, absenteeism).
- Existing processes are **reactive**: action is taken only after something goes wrong.
- Personnel often hesitate to talk about stress because of stigma or fear that it will affect their career.
- Welfare teams have **no data** on which units are under strain, so welfare programs are planned blindly.

## 3. The solution

Welfare Monitor provides two things:

1. **For the individual:** a private, 2-minute daily "check-in" (9 simple 1–5 questions + an optional voice note). The system converts the answers into a **Wellbeing Score (0–100)**, shows trends over time, and gives a plain-language observation such as "your sleep reading stands out today; an earlier night may help". It is **never a diagnosis**.
2. **For the welfare team:** an admin dashboard showing **only aggregated** data (organisation-wide trend, unit-level pattern flags such as "Unit 7 Night Ops: sleep below baseline for 2 weeks"). Groups smaller than a minimum size (8 people) are hidden so nobody can be identified. Admins can then launch **welfare initiatives** (workshops, peer support circles, workload reviews) and export summary reports.

So the system moves welfare from **reactive → proactive / predictive**.

## 4. Who uses it

| Role | Who | What they can do |
| --- | --- | --- |
| **Personnel** | Any staff member | Log in with consent, do daily check-in, record voice note, view own dashboard and history, read AI observation, (planned) chat with AI assistant, view resources |
| **Welfare Administrator** | Welfare officer / HR / counsellor | View aggregated dashboard, view non-clinical pattern flags per unit, manage welfare initiatives (draft → active → completed), generate summary reports |
| **System (AI)** | Google Gemini (planned) | Produce non-clinical observations and assistant replies within strict guardrails |

## 5. How the app works: a user's journey

**Personnel flow**
1. Opens the website → **Login screen**: enters name, chooses role "Personnel", ticks the **consent** box ("participation is voluntary").
2. Lands on **Dashboard**: greeting, big **Wellbeing Ring** (today's score), stat tiles for each metric, **Wellbeing Trend chart**, **Check-in consistency heatmap** (like GitHub's contribution graph), list of recent check-ins.
3. Clicks **Check-in** → answers 9 questions one by one (Stress, Sleep, Fatigue, Mood, Energy, Workload, Focus, Social connection, Physical tension), each on a 1–5 scale.
   - If an answer looks concerning (e.g. stress 4 or 5), a **follow-up** appears: "What's contributing?" with chips (Workload, Sleep, Personal, Health, Team, Other) and an optional note.
4. **Voice note step (optional):** records a short clip with the microphone; the system analyses **tone only** (calm / tense / tired / upbeat), never the words.
5. **Review step:** sees all answers before submitting.
6. **Result:** gets an AI-style observation with tags, then returns to the dashboard where the new entry is added to the trend.

**Admin flow**
1. Logs in as "Welfare Administrator".
2. **Overview:** participating personnel count, organisation wellbeing score, minimum group size, org-wide trend (7 or 14 weeks), and **pattern flags** per unit.
3. **Initiatives:** list of welfare programs; click the status badge to move it Draft → Active → Completed.
4. **Reports:** select sections (trend, flags, initiative summary) → "Generate summary report".

## 6. What makes it different

- **Voluntary and personal-first:** the individual benefits first (own insight), not the organisation.
- **Privacy by design:** admins never see individual scores; only groups ≥ 8 people.
- **Non-clinical AI with guardrails:** AI observations are suggestions, never diagnosis, never used for promotion/discipline.
- **Multimodal input:** numeric self-report + contextual reasons + voice tone.
- **Predictive trend view:** daily data → trend lines → early flags before a crisis.
- **Modern, calm UI:** mobile-friendly, animated but respects "reduced motion" accessibility setting.

## 7. Ethics, privacy and limits

- This is an **academic prototype** using **synthetic (generated) data**, not a medical device or surveillance tool.
- Output is **never** a medical/psychological diagnosis.
- Output is **never** used for promotion, discipline, recruitment, security clearance or fitness-for-duty decisions.
- Minimal personal data is sent to the AI provider.
- Serious safety concerns are directed to a human / emergency support.

---

# PART B: TECHNICAL

## 8. Technology stack

| Layer | Technology | Why chosen |
| --- | --- | --- |
| Frontend framework | **Next.js 15 (App Router) + React 18** | Component-based UI, fast, can export static site |
| Language | **TypeScript** | Type safety, fewer bugs |
| Styling | **Tailwind CSS 3** | Utility classes, consistent design, responsive |
| Animation | **anime.js v5** | Lightweight, smooth micro-animations |
| Font | Quicksand (Google Fonts via `next/font`) | Soft, friendly look for a wellbeing app |
| Charts | Custom SVG components (TrendArea, Sparkline, WellbeingRing, Heatmap, AnimatedBars) | No heavy chart library, full design control |
| Backend | **Node.js + Express 4** | Simple REST API, JavaScript across the stack |
| Backend middleware | helmet (security headers), cors, morgan (logging), express.json | Standard security/observability |
| Auth | **JWT (jsonwebtoken)** / Supabase Auth | Stateless tokens, role claims |
| Database | **PostgreSQL / Supabase** (`pg` driver) | Relational data, strong consistency, row-level security |
| AI | **Google Gemini API** | LLM for non-clinical observations and assistant |
| Voice capture | Browser **MediaRecorder API** | Records audio in the browser, no plugin |
| Testing | Jest + Supertest | Unit and API tests |
| Deployment | Static export → **Surge.sh** (prototype); planned Vercel + managed DB | Free, quick hosting |
| Dev tools | ESLint, nodemon, Git/GitHub | Code quality, auto-reload, versioning |

## 9. System architecture

Three-tier architecture: **Presentation (Next.js) → Application (Express REST API) → Data (PostgreSQL)**, plus an external **AI service (Gemini)**.

```
┌────────────────────────────── PRESENTATION LAYER (Next.js) ──────────────────────────────┐
│ Login │ Dashboard │ Check-in │ Assistant │ Resources │ Admin Overview/Initiatives/Reports│
└────────────────────────────────────────────┬─────────────────────────────────────────────┘
                                             │ HTTPS + JSON (JWT in Authorization header)
┌────────────────────────────────────────────▼─────────────────────────────────────────────┐
│                      APPLICATION LAYER (Node.js + Express, /api)                         │
│ Middleware: helmet → cors → morgan → json → requireAuth → requireRole                    │
│ Routes: /auth /users /assessments /ai /dashboard /admin /initiatives /notifications      │
│ Services: geminiService (AI)    aggregationService (privacy-safe stats)                  │
│ Validators: assessment.validator    Error handler (central)                              │
└───────────────┬─────────────────────────────────────────────────┬────────────────────────┘
                │ SQL (pg)                                        │ HTTPS
    ┌───────────▼──────────────────┐                    ┌─────────▼────────────────┐
    │ DATA LAYER: PostgreSQL       │                    │ Google Gemini API        │
    │ users, units, assessments,   │                    │ (structured prompt,      │
    │ ai_analysis, initiatives,    │                    │ JSON output, guardrails) │
    │ notifications, audit_logs    │                    └──────────────────────────┘
    └──────────────────────────────┘
```

**Data flow (personnel):**
`Personnel → Check-in UI → POST /api/assessments → validate → save → Gemini → validated result → save ai_analysis → Personal Dashboard`

**Data flow (admin):**
`Database → aggregationService (group ≥ 8) → GET /api/dashboard / admin → Admin Dashboard → Initiatives / Reports`

## 10. Folder structure

```
capstone_project/
├── README.md
├── Capstone_Presentation_v2.pptx
├── docs/                         ← this documentation, FRS, SRS
├── frontend/                     ← Next.js app
│   ├── src/app/                  layout.tsx (font, metadata), page.tsx (app state + screen router), globals.css
│   ├── src/components/app/       AppShell, Sidebar, TopBar, MobileTabBar, Modal, ScreenTransition,
│   │                             WellbeingRing, TrendArea, Sparkline, StatTile, CheckinHeatmap, nav.ts
│   ├── src/components/app/screens/  Login, Dashboard, CheckIn, Assistant, Resources,
│   │                                AdminOverview, AdminInitiatives, AdminReports
│   ├── src/components/icons/     LineIcons, Logomark
│   ├── src/components/motion/    AnimatedBars
│   ├── src/lib/mockData.ts       metrics, scoring, synthetic history, mock analysis, mock admin data
│   ├── public/images/            login and resources photos
│   └── out/                      static export deployed to Surge
└── backend/                      ← Express API
    └── src/
        ├── server.js, app.js     entry point and Express app
        ├── config/db.js          PostgreSQL connection
        ├── routes/               one router per module (+ index.js mounts under /api)
        ├── controllers/          request handlers per module
        ├── models/               user, assessment, aiAnalysis, welfareInitiative, notification, auditLog
        ├── middleware/           auth, role, errorHandler
        ├── services/             geminiService, aggregationService
        ├── validators/           assessment.validator
        └── utils/asyncHandler.js
```

## 11. Frontend: screens and components

**State management:** `src/app/page.tsx` holds the app state with React `useState`: `authed`, `role`, `name`, `screen`, `history` (list of assessments), `lastAnalysis`. It renders `Login` until authenticated, then `AppShell` with the current screen. It is a single-page app; navigation is by changing `screen`, wrapped in an animated `ScreenTransition`.

| Screen | File | What it does |
| --- | --- | --- |
| Login | `screens/Login.tsx` | Name input, role choice (Personnel / Welfare Admin), consent checkbox, animated card |
| Dashboard | `screens/Dashboard.tsx` | Greeting, WellbeingRing, StatTiles per metric with sparkline, TrendArea chart (expandable modal), CheckinHeatmap (10 weeks), recent check-ins, latest AI observation |
| Check-in | `screens/CheckIn.tsx` | 11-step wizard: 9 metric questions → voice note → review; progress bar; follow-up prompt for concerning answers; result screen |
| Assistant | `screens/Assistant.tsx` | Currently "Coming soon". Full chat UI with typing animation is already written (commented out) using rule-based replies |
| Resources | `screens/Resources.tsx` | Currently "Coming soon". Initiative cards with "I'm interested" opt-in already written (commented out) |
| Admin Overview | `screens/AdminOverview.tsx` | KPI tiles (312 personnel, org score, min group size 8), 7/14-week bar chart, pattern flags list |
| Admin Initiatives | `screens/AdminInitiatives.tsx` | Initiative list; click badge to cycle draft → active → completed |
| Admin Reports | `screens/AdminReports.tsx` | Choose report sections, generate (simulated) quarterly summary |

**Shared layout components:** `AppShell` (sidebar + top bar + content, sidebar collapse saved in `localStorage`), `Sidebar` / `MobileTabBar` (role-based navigation from `nav.ts`), `TopBar` (title, switch role, sign out).

**Accessibility:** every animation checks `prefers-reduced-motion`; buttons have `aria-label`s; layout is responsive (mobile tab bar under `sm` breakpoint).

## 12. Core logic: the wellbeing score and the analysis

Defined in `frontend/src/lib/mockData.ts`.

**9 metrics** (each scored 1–5):

| Metric | Question | Direction |
| --- | --- | --- |
| Stress | How pressured do you feel right now? | inverted (high = bad) |
| Sleep | How rested do you feel today? | normal |
| Fatigue | How physically worn down are you? | inverted |
| Mood | How would you describe your mood? | normal |
| Energy | How much energy do you have? | normal |
| Workload | How manageable does your workload feel? | normal |
| Focus | How well could you concentrate today? | normal |
| Social connection | How connected did you feel to others? | normal |
| Physical tension | Any aches, strain, or tension today? | inverted |

**Composite Wellbeing Score (0–100):**

1. Normalise: for inverted metrics use `6 − value`, so that 5 always means "good".
2. `avg = mean(normalised values)` → range 1 to 5.
3. `score = round(((avg − 1) / 4) × 100)` → range 0 to 100.

*Example:* all answers 3 → avg 3 → ((3−1)/4)×100 = **50**. All "best" answers → **100**.

**Concerning reading rule:** normal metric ≤ 2, or inverted metric ≥ 4. This triggers the follow-up prompt and is highlighted in the analysis.

**Analysis (`analyzeEntry`)** produces `{ summary, tags }`:
- No concerning readings → "Everything is in a steady, healthy range…" with tags `Steady`, `Non-clinical`.
- Otherwise → names the metrics that stand out, adds a gentle suggestion, mentions the reasons the user chose and their note, and the voice tone. Always states "not a diagnosis".

In the prototype this is **rule-based**; in the final build the same structured input goes to Gemini, and the output is validated into the same `{summary, tags}` shape.

**Synthetic data:** `generateHistory(70)` creates 70 days of realistic history using a **seeded pseudo-random generator** (seed 42, linear congruential formula `s = (s×9301 + 49297) mod 233280`) with a slight improving trend, so the demo is repeatable.

## 13. Voice-note feature

- Uses `navigator.mediaDevices.getUserMedia({audio:true})` and the **MediaRecorder API** to record in the browser.
- States: `idle → recording → recorded → analyzing → done` (or `error` if mic denied / unsupported).
- User can play back, analyse, or re-record. A timer shows duration.
- Prototype: tone result (Calm, A little tense, Tired, Upbeat) is **simulated**. Planned: send the clip to an AI provider for **tone/sentiment only, no transcript stored**.

## 14. Backend: API design

Base URL: `/api`. Health check: `GET /health` → `{status:"ok"}`.

Middleware pipeline: `helmet` (secure HTTP headers) → `cors` (only `CLIENT_ORIGIN`) → `morgan` (request logs) → `express.json` → routes → central `errorHandler` (returns `{error}` with status). `asyncHandler` forwards async errors.

**Planned endpoints:**

| Module | Method & Path | Role | Purpose |
| --- | --- | --- | --- |
| Auth | POST `/api/auth/register` | public | Create account (with consent) |
| Auth | POST `/api/auth/login` | public | Returns JWT |
| Auth | POST `/api/auth/logout` | any | End session |
| Users | GET / PUT `/api/users/me` | personnel | View / update profile, consent |
| Users | DELETE `/api/users/me` | personnel | Delete account and data |
| Assessments | POST `/api/assessments` | personnel | Submit check-in |
| Assessments | GET `/api/assessments?from=&to=` | personnel | Own history |
| Assessments | GET `/api/assessments/:id` | personnel (owner) | One entry + analysis |
| AI | POST `/api/ai/analyze/:assessmentId` | personnel | Generate observation |
| AI | POST `/api/ai/assistant` | personnel | Chat message to assistant |
| Dashboard | GET `/api/dashboard/me` | personnel | Score, trend, streak |
| Admin | GET `/api/admin/overview?range=` | welfare_admin | Aggregated KPIs + trend |
| Admin | GET `/api/admin/flags` | welfare_admin | Pattern flags (group ≥ 8) |
| Admin | GET `/api/admin/reports?format=pdf|csv` | welfare_admin | Export summary |
| Initiatives | GET `/api/initiatives` | any | List (personnel see non-draft) |
| Initiatives | POST / PUT / PATCH status / DELETE | welfare_admin | Manage initiatives |
| Initiatives | POST `/api/initiatives/:id/interest` | personnel | Opt in |
| Notifications | GET `/api/notifications`, PATCH `/:id/read` | any | Reminders / updates |

**Sample request:**
```json
POST /api/assessments
Authorization: Bearer <JWT>
{
  "scores": { "stress": 4, "sleep": 2, "fatigue": 3, "mood": 3, "energy": 3,
              "workload": 2, "focus": 3, "social": 4, "physical": 2 },
  "details": { "stress": { "reasons": ["Workload"], "note": "Double shift this week" } },
  "voiceTone": "Tense"
}
```
**Sample response:**
```json
{ "id": "a1b2", "date": "2026-12-11", "wellbeing": 44,
  "analysis": { "summary": "Your stress and sleep readings stand out a little today...",
                "tags": ["Stress", "Sleep", "Workload", "Non-clinical"] } }
```

## 15. Database design

PostgreSQL tables (planned schema):

| Table | Key columns |
| --- | --- |
| **units** | id (PK), name, description, created_at |
| **users** | id (PK, UUID), name, email (unique), password_hash, role (`personnel` / `welfare_admin`), unit_id (FK→units), consent_given (bool), consent_at, created_at |
| **wellness_assessments** | id (PK), user_id (FK), date, stress, sleep, fatigue, mood, energy, workload, focus, social, physical (SMALLINT 1–5, CHECK), wellbeing (0–100), details (JSONB), voice_tone, created_at |
| **ai_analysis** | id (PK), assessment_id (FK, unique), summary, tags (TEXT[]), model, prompt_version, created_at |
| **wellness_trends** | id, user_id or unit_id, period_start, period_end, avg_wellbeing, metric_avgs (JSONB) |
| **welfare_initiatives** | id (PK), title, description, status (`draft`/`active`/`completed`), audience, unit_id (nullable FK), created_by (FK→users), created_at, updated_at |
| **initiative_interest** | user_id, initiative_id (composite PK), created_at |
| **notifications** | id, user_id (FK), type, message, read (bool), created_at |
| **audit_logs** | id, actor_id (FK), action, entity, entity_id, ip, created_at |

**Relationships (ER summary):**
- unit 1 — N users
- user 1 — N wellness_assessments
- wellness_assessment 1 — 1 ai_analysis
- user (admin) 1 — N welfare_initiatives
- users N — M welfare_initiatives (via initiative_interest)
- user 1 — N notifications, 1 — N audit_logs

```
units ─1───N─ users ─1───N─ wellness_assessments ─1───1─ ai_analysis
                │ 1                                     
                ├───N─ notifications                   
                ├───N─ audit_logs                      
                └───N─ welfare_initiatives (created_by) ─N───M─ users (interest)
```

## 16. AI (Gemini) integration design

`backend/src/services/geminiService.js` will wrap all calls.

1. **Input minimisation:** send only scores, chosen reason tags, short note, voice tone. No name, email, unit or ID.
2. **Structured prompt:** system instructions define the role ("non-clinical wellness companion"), forbidden outputs (diagnosis, medication, career judgement), and require **JSON output** `{summary, tags}`.
3. **Validation:** response is parsed and checked (length, allowed tags, banned words like "diagnosis", "disorder"). If invalid → fall back to the rule-based `analyzeEntry`.
4. **Safety escalation:** if the note contains self-harm / crisis keywords, skip the AI and show human/emergency support contacts.
5. **Logging:** store model name and prompt version in `ai_analysis` for traceability.

## 17. Security design

| Threat | Control |
| --- | --- |
| Unauthorised access | JWT authentication (`requireAuth`), token expiry (`JWT_EXPIRES_IN=7d`) |
| Privilege escalation | Role-based access (`requireRole('welfare_admin')`) |
| Re-identification from stats | Aggregation only for groups ≥ 8 (`aggregationService`) |
| Data interception | HTTPS (TLS) in transit; DB encryption at rest |
| Password theft | Passwords hashed (bcrypt), never stored in plain text |
| XSS / clickjacking | helmet security headers, React auto-escaping |
| CSRF / cross-origin abuse | CORS restricted to `CLIENT_ORIGIN` |
| Bad input | Server-side validation of every score (integer 1–5) |
| Secrets leak | `.env` (not committed); `.env.example` template only |
| Accountability | `audit_logs` for privileged/admin actions |

## 18. Deployment

- Frontend is built with `next build` using `output: 'export'` → static HTML/JS/CSS in `frontend/out/`.
- Deployed to **Surge.sh** at `welfare-monitor-capstone.surge.sh`.
- Planned production: frontend on Vercel, backend on a Node host (Render/Railway), database on Supabase PostgreSQL, secrets in environment variables.

## 19. How to run the project

```bash
# Frontend
cd frontend
npm install
npm run dev        # opens http://localhost:3000
npm run build      # creates static export in /out
```
```bash
# Backend
cd backend
cp .env.example .env   # fill DATABASE_URL, JWT_SECRET, GEMINI_API_KEY
npm install
npm run dev            # http://localhost:4000/health
```

## 20. Current implementation status (honest)

| Area | Status |
| --- | --- |
| UI/UX design, all 8 screens | ✅ Done |
| Login with role + consent | ✅ Done (client-side, no real authentication yet) |
| 9-question check-in wizard, follow-ups, review | ✅ Done |
| Voice recording (real mic) | ✅ Done; tone analysis is simulated |
| Wellbeing score, trend chart, heatmap, stat tiles | ✅ Done (synthetic data) |
| Rule-based non-clinical analysis | ✅ Done |
| Admin overview, flags, initiatives lifecycle, report flow | ✅ Done (mock data) |
| Wellness assistant & resources | 🟡 UI built, hidden behind "Coming soon" |
| Static deployment (Surge) | ✅ Done |
| Backend structure (Express, routes, middleware, folders) | 🟡 Scaffolded; endpoints return "not implemented yet" |
| Database, JWT auth, Gemini API, aggregation | ⏳ Planned (next phase) |
| Automated tests | ⏳ Planned (Jest + Supertest set up) |

> Tip: Sir ko clearly bolo: "Frontend prototype fully working hai with synthetic data; backend architecture ready hai, integration next phase hai." Honesty viva me hamesha better impression deti hai.

## 21. Testing

| Type | What | Tool |
| --- | --- | --- |
| Unit | `composite()` score formula, `analyzeEntry()` rules, validator | Jest |
| API | Each endpoint: status codes, auth required, role checks | Supertest |
| UI / manual | Every screen on desktop and mobile, mic denied case, reduced-motion | Browser |
| Privacy | Admin query for a group of 5 returns no data | Jest |
| Security | Request without token → 401; personnel calling admin API → 403 | Supertest |

Sample test cases:

| ID | Input | Expected |
| --- | --- | --- |
| TC-01 | All metrics = 3 | Wellbeing = 50 |
| TC-02 | Normal metrics 5, inverted metrics 1 | Wellbeing = 100 |
| TC-03 | Stress = 5 | Follow-up prompt shown; "Stress" tag in analysis |
| TC-04 | All in healthy range | Summary says "steady, healthy range" |
| TC-05 | Microphone permission denied | Error "Microphone access was denied or unavailable." |
| TC-06 | Login without consent ticked | Cannot continue |
| TC-07 | Admin clicks "draft" badge | Status becomes "active" |
| TC-08 | Score = 7 sent to API | 400 Bad Request |

## 22. Future scope / roadmap

| Phase | Focus |
| --- | --- |
| 1. Capstone (current) | Auth, assessment, history, charts, Gemini analysis, assistant, admin dashboard, privacy controls |
| 2. Enhanced analytics | Long-term trends, configurable thresholds, group analytics, ML forecasting of next-week risk |
| 3. Proactive welfare | Reminders, personal wellness plans, human follow-up workflow |
| 4. Advanced AI | Multilingual (Hindi etc.) assistant, RAG over approved resources, explainable AI |
| 5. Enterprise | SSO, organisation hierarchy, high availability, HRMS integrations, mobile app |

---

# PART C: PRESENTATION GUIDE (Hinglish)

## 23. Sir ke saamne kaise present karein (slide flow)

**Slide 1: Title.** Project ka naam, team, guide.
Bolna: "Good morning sir. Hamara project hai *AI-Based Predictive Personnel Stress and Welfare Monitoring System*, jiska naam humne Welfare Monitor rakha hai."

**Slide 2: Problem.**
Bolna: "Sir, army, police jaise uniformed forces me log long aur irregular shifts karte hain. Stress, neend ki kami, thakaan dheere-dheere build hoti hai aur kisi ko pata nahi chalta jab tak problem badi na ho jaye. Abhi ka system *reactive* hai, matlab kuch galat hone ke baad action hota hai. Aur stigma ki wajah se log khud bolte bhi nahi."

**Slide 3: Solution.**
Bolna: "Humara solution ek web platform hai jisme do side hain. Personnel daily 2 minute ka voluntary check-in karta hai, 9 sawal 1 se 5 scale pe, aur optional voice note. System isse 0 se 100 ka Wellbeing Score banata hai, trend dikhata hai aur ek non-clinical suggestion deta hai. Doosri side welfare officer ko sirf group-level anonymised data dikhta hai, taaki wo time pe workshops ya support programs start kar sake. Isse system reactive se *proactive* ban jata hai."

**Slide 4: Users / Roles.** Personnel aur Welfare Admin, kaun kya kar sakta hai (Section 4 table).

**Slide 5: Architecture.** Section 9 ka diagram.
Bolna: "Three-tier architecture hai sir: Next.js frontend, Node-Express REST API backend, PostgreSQL database, aur AI ke liye Google Gemini API."

**Slide 6: Tech stack.** Section 8 table; har technology ka "why" ek line me.

**Slide 7: Wellbeing Score logic.** Formula samjhao (Section 12).
Bolna: "Stress, fatigue, physical tension jaise metrics me zyada value kharab hoti hai, isliye unko invert karte hain: 6 minus value. Phir sabka average leke 0–100 pe scale karte hain. Example: sab 3 diya to score 50 aayega."

**Slide 8: Privacy & Ethics.** Minimum group size 8, voluntary consent, no diagnosis, not for promotion/discipline. *Ye point sir ko sabse zyada impress karega, confidently bolna.*

**Slide 9: Database / ER diagram.** Section 15.

**Slide 10: Live demo.** (neeche script)

**Slide 11: Current status + Future scope.** Sections 20 and 22.

**Slide 12: Conclusion.**
Bolna: "Sir, ye system personnel ki wellbeing ko early detect karne me help karta hai, privacy ko respect karte hue, aur welfare teams ko data-driven decisions lene deta hai. Thank you."

## 24. Live demo script (about 4 minutes)

1. Open `https://welfare-monitor-capstone.surge.sh`.
2. **Login:** naam likho, *Personnel* choose karo, consent box dikhao. "Participation voluntary hai sir, bina consent aage nahi badh sakte."
3. **Dashboard:** Wellbeing ring, stat tiles, trend chart (expand karke dikhao), heatmap. "Ye 70 din ka synthetic data hai."
4. **Check-in:** Stress pe 5 select karo → follow-up aayega → "Workload" chip choose karo, note likho. Baaki sawal jaldi karo.
5. **Voice note:** mic dabao, 3–4 second bolo, stop, "Analyze" dabao. "Sirf tone analyse hota hai, words nahi."
6. **Review → Submit:** AI observation dikhao, aur dikhao ki line me "not a diagnosis" likha hai.
7. Dashboard pe wapas: naya "Today" entry trend me add ho gaya.
8. Top bar se **Switch role** → Admin: Overview (minimum group size 8, pattern flags), Initiatives (badge click karke draft → active), Reports (generate).
9. Sign out.

## 25. Viva questions and answers

**Q1. Ye project predictive kaise hai?**
Daily data se trend banta hai; agar kisi metric ka trend kai din tak ek direction me jata hai (jaise Unit 7 me sleep 2 hafte se baseline se neeche), to system pehle hi flag kar deta hai, problem badi hone se pehle. Future phase me ML forecasting add karenge.

**Q2. Privacy kaise ensure karte ho?**
Voluntary consent, admin ko individual data kabhi nahi dikhta, sirf groups ≥ 8 ka aggregate. Minimum data AI ko jata hai (no name/ID). JWT + role-based access, HTTPS, encryption, audit logs.

**Q3. Minimum group size 8 kyun?**
Chhote group me (jaise 2–3 log) average se individual pehchana ja sakta hai. Ise k-anonymity concept kehte hain. 8 ek safe threshold hai, configurable rakha jayega.

**Q4. AI galat ya harmful advice de to?**
Structured prompt + JSON output + validation (banned words check). Invalid hua to rule-based fallback. Crisis keywords pe AI skip hoke human/emergency contact dikhaya jata hai. AI kabhi diagnosis nahi deta.

**Q5. Gemini hi kyun?**
Strong language understanding, JSON mode, free tier for students, Google ecosystem. Service layer alag hai, isliye provider badalna easy hai.

**Q6. Next.js kyun, plain React kyun nahi?**
Routing, optimisation, font handling built-in, aur static export se free hosting possible. TypeScript se type safety.

**Q7. PostgreSQL kyun, MongoDB kyun nahi?**
Data relational hai (user → assessments → analysis, units), aur aggregation queries (AVG, GROUP BY, HAVING COUNT ≥ 8) SQL me natural hain. Supabase se row-level security bhi milti hai.

**Q8. Wellbeing score ka formula?**
Inverted metrics = 6 − value, average nikalo (1–5), phir ((avg − 1) / 4) × 100.

**Q9. Data abhi real hai?**
Nahi sir, synthetic hai, seeded random generator (seed 42) se banaya hai, taaki demo har baar same aur ethical rahe.

**Q10. Voice analysis kaise kaam karega?**
Browser ka MediaRecorder API audio record karta hai. Prototype me tone simulated hai; final me audio AI provider ko jayega sirf tone/sentiment ke liye, transcript store nahi hoga.

**Q11. Koi employee jhoot bole to?**
System voluntary aur personal benefit ke liye hai, punishment ke liye nahi, isliye jhoot bolne ka incentive kam hai. Aur ye diagnosis tool nahi, ek self-reflection aid hai.

**Q12. Backend abhi kitna bana hai?**
Express app, security middleware, 8 module routes, controllers/models/services ka structure ready hai. Database, JWT auth aur Gemini integration next phase me implement honge.

**Q13. Limitations kya hain?**
Self-reported data biased ho sakta hai; abhi synthetic data; real clinical validation nahi; internet chahiye; AI output ko human oversight chahiye.

**Q14. Existing systems se kaise alag?**
Generic wellness apps individual-only hain; HR survey tools yearly aur non-personal hain. Humara system daily, personal + organisational dono, privacy-first aur uniformed-force context ke liye designed hai.
