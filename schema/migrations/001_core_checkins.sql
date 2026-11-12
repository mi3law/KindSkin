-- KindSkin · Migration 001 · core check-ins (schema v1)
-- For a future move from localStorage to a real database (PostgreSQL).
-- Matches the original single-file app: one check-in per user per day.

CREATE TABLE IF NOT EXISTS users (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
  -- No names, emails or schools: KindSkin works with anonymous IDs only.
);

CREATE TABLE IF NOT EXISTS checkins (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  log_date     DATE NOT NULL,
  flare        SMALLINT NOT NULL CHECK (flare BETWEEN 1 AND 10),
  stress       SMALLINT NOT NULL CHECK (stress BETWEEN 1 AND 10),
  symptoms     TEXT[] NOT NULL DEFAULT '{}',
  emotions     TEXT[] NOT NULL DEFAULT '{}',
  screen_time  NUMERIC(4,1) CHECK (screen_time BETWEEN 0 AND 12),
  triggers     TEXT[] NOT NULL DEFAULT '{}',
  note         VARCHAR(500) NOT NULL DEFAULT '',
  mode         TEXT NOT NULL DEFAULT 'building' CHECK (mode IN ('onboarding', 'building', 'trends')),
  is_demo      BOOLEAN NOT NULL DEFAULT false,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, log_date)
);

CREATE INDEX IF NOT EXISTS checkins_user_date ON checkins (user_id, log_date DESC);

CREATE TABLE IF NOT EXISTS schema_version (version INT PRIMARY KEY, applied_at TIMESTAMPTZ NOT NULL DEFAULT now());
INSERT INTO schema_version (version) VALUES (1) ON CONFLICT DO NOTHING;
