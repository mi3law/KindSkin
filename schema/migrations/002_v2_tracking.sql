-- KindSkin · Migration 002 · acne blueprint, biology & lifestyle (schema v2)
-- Mirrors MIGRATIONS[2] in js/ks-schema.js. Safe to run on a v1 database:
-- every new column has a default, so existing rows stay valid.

BEGIN;

-- Acne blueprint + timeline log
ALTER TABLE checkins
  ADD COLUMN IF NOT EXISTS breakout_date  DATE,
  ADD COLUMN IF NOT EXISTS acne_types     TEXT[] NOT NULL DEFAULT '{}',   -- comedonal | inflammatory | severe
  ADD COLUMN IF NOT EXISTS acne_severity  TEXT CHECK (acne_severity IN ('mild', 'moderate', 'severe')),
  ADD COLUMN IF NOT EXISTS acne_zones     TEXT[] NOT NULL DEFAULT '{}',   -- tzone | cheeks | jawline | body
  ADD CONSTRAINT breakout_not_after_log CHECK (breakout_date IS NULL OR breakout_date <= log_date);

-- Biology, lifestyle and routine
ALTER TABLE checkins
  ADD COLUMN IF NOT EXISTS sleep_hours      NUMERIC(3,1) CHECK (sleep_hours BETWEEN 0 AND 14),
  ADD COLUMN IF NOT EXISTS sleep_quality    SMALLINT CHECK (sleep_quality BETWEEN 1 AND 5),
  ADD COLUMN IF NOT EXISTS cycle_phase      TEXT CHECK (cycle_phase IN ('menstruation', 'follicular', 'ovulation', 'luteal', 'unsure')),
  ADD COLUMN IF NOT EXISTS cycle_estimated  BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS diet             TEXT[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS environment      TEXT[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS environment_note VARCHAR(200) NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS routine_am       TEXT[] NOT NULL DEFAULT '{}',  -- cleanse | treat | moisturize | spf
  ADD COLUMN IF NOT EXISTS routine_pm       TEXT[] NOT NULL DEFAULT '{}';

-- Skin profile (one per user)
CREATE TABLE IF NOT EXISTS profiles (
  user_id            UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  skin_type          TEXT CHECK (skin_type IN ('oily', 'dry', 'combination', 'sensitive', 'normal')),
  sex                TEXT NOT NULL DEFAULT 'unspecified' CHECK (sex IN ('female', 'male', 'unspecified')),
  track_cycle        BOOLEAN,
  cycle_length       SMALLINT NOT NULL DEFAULT 28 CHECK (cycle_length BETWEEN 21 AND 45),
  last_period_start  DATE,
  labs_enabled       BOOLEAN NOT NULL DEFAULT false,
  nudges             BOOLEAN NOT NULL DEFAULT false,
  setup_done         BOOLEAN NOT NULL DEFAULT false,
  updated_at         TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Special events (stress anticipation)
CREATE TABLE IF NOT EXISTS events (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  event_date  DATE NOT NULL,
  title       VARCHAR(60) NOT NULL,
  kind        TEXT NOT NULL DEFAULT 'other' CHECK (kind IN ('exam', 'school', 'social', 'photo', 'sports', 'other')),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS events_user_date ON events (user_id, event_date);

-- Optional lab panels — stored exactly as entered, never interpreted.
CREATE TABLE IF NOT EXISTS lab_panels (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  test_date   DATE NOT NULL,
  note        VARCHAR(200) NOT NULL DEFAULT ''
);
CREATE TABLE IF NOT EXISTS lab_markers (
  panel_id    UUID NOT NULL REFERENCES lab_panels(id) ON DELETE CASCADE,
  marker_id   VARCHAR(40) NOT NULL,         -- totalTestosterone, hsCrp, ...
  label       VARCHAR(40) NOT NULL,
  value       NUMERIC NOT NULL,
  unit        VARCHAR(12) NOT NULL DEFAULT '',
  PRIMARY KEY (panel_id, marker_id)
);

INSERT INTO schema_version (version) VALUES (2) ON CONFLICT DO NOTHING;

COMMIT;
