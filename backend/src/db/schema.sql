CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS units (
  id          SERIAL PRIMARY KEY,
  name        TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL DEFAULT '',
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS users (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name              TEXT NOT NULL,
  email             TEXT NOT NULL UNIQUE,
  password_hash     TEXT NOT NULL,
  role              TEXT NOT NULL CHECK (role IN ('personnel', 'welfare_admin')),
  unit_id           INTEGER REFERENCES units(id) ON DELETE SET NULL,
  consent_given     BOOLEAN NOT NULL DEFAULT FALSE,
  consent_at        TIMESTAMPTZ,
  reminders_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  token_version     INTEGER NOT NULL DEFAULT 0,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Existing accounts count as verified; self-registration inserts FALSE explicitly.
ALTER TABLE users ADD COLUMN IF NOT EXISTS email_verified BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS failed_logins INTEGER NOT NULL DEFAULT 0;
ALTER TABLE users ADD COLUMN IF NOT EXISTS locked_until TIMESTAMPTZ;

CREATE TABLE IF NOT EXISTS auth_codes (
  user_id    UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  purpose    TEXT NOT NULL CHECK (purpose IN ('verify', 'reset')),
  code_hash  TEXT NOT NULL,
  attempts   INTEGER NOT NULL DEFAULT 0,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, purpose)
);

CREATE TABLE IF NOT EXISTS wellness_assessments (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  date       DATE NOT NULL,
  stress     SMALLINT NOT NULL CHECK (stress BETWEEN 1 AND 5),
  sleep      SMALLINT NOT NULL CHECK (sleep BETWEEN 1 AND 5),
  fatigue    SMALLINT NOT NULL CHECK (fatigue BETWEEN 1 AND 5),
  mood       SMALLINT NOT NULL CHECK (mood BETWEEN 1 AND 5),
  energy     SMALLINT NOT NULL CHECK (energy BETWEEN 1 AND 5),
  workload   SMALLINT NOT NULL CHECK (workload BETWEEN 1 AND 5),
  focus      SMALLINT NOT NULL CHECK (focus BETWEEN 1 AND 5),
  social     SMALLINT NOT NULL CHECK (social BETWEEN 1 AND 5),
  physical   SMALLINT NOT NULL CHECK (physical BETWEEN 1 AND 5),
  wellbeing  SMALLINT NOT NULL CHECK (wellbeing BETWEEN 0 AND 100),
  details    JSONB NOT NULL DEFAULT '{}',
  voice_tone TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, date)
);
CREATE INDEX IF NOT EXISTS idx_assessments_date ON wellness_assessments (date);

CREATE TABLE IF NOT EXISTS ai_analysis (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assessment_id  UUID NOT NULL UNIQUE REFERENCES wellness_assessments(id) ON DELETE CASCADE,
  summary        TEXT NOT NULL,
  tags           TEXT[] NOT NULL DEFAULT '{}',
  crisis         BOOLEAN NOT NULL DEFAULT FALSE,
  model          TEXT NOT NULL,
  prompt_version TEXT NOT NULL,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS welfare_initiatives (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title       TEXT NOT NULL,
  description TEXT NOT NULL,
  status      TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'completed')),
  audience    TEXT NOT NULL,
  unit_id     INTEGER REFERENCES units(id) ON DELETE CASCADE,
  created_by  UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS initiative_interest (
  user_id       UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  initiative_id UUID NOT NULL REFERENCES welfare_initiatives(id) ON DELETE CASCADE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, initiative_id)
);

CREATE TABLE IF NOT EXISTS notifications (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type       TEXT NOT NULL,
  message    TEXT NOT NULL,
  read       BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications (user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS audit_logs (
  id         BIGSERIAL PRIMARY KEY,
  actor_id   UUID REFERENCES users(id) ON DELETE SET NULL,
  action     TEXT NOT NULL,
  entity     TEXT NOT NULL,
  entity_id  TEXT,
  ip         TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

INSERT INTO units (name) VALUES
  ('Unit 1 — Headquarters'),
  ('Unit 2 — Training'),
  ('Unit 3 — Logistics'),
  ('Unit 7 — Night Ops')
ON CONFLICT (name) DO NOTHING;
