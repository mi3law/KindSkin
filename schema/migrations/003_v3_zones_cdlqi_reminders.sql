-- KindSkin · Migration 003 · body zones, acne care, reminders, CDLQI (schema v3)
-- Mirrors MIGRATIONS[3] in js/ks-schema.js. Safe to run on a v2 database.

BEGIN;

-- 1 · Split the 4 old zones into 10 face & body zones
--     tzone → forehead + nose · jawline → jawline + chin · body → chest + back + shoulders
UPDATE checkins
SET acne_zones = ARRAY(
  SELECT DISTINCT z FROM unnest(acne_zones) AS old(zone)
  CROSS JOIN LATERAL unnest(CASE old.zone
    WHEN 'tzone'   THEN ARRAY['forehead', 'nose']
    WHEN 'jawline' THEN ARRAY['jawline', 'chin']
    WHEN 'body'    THEN ARRAY['chest', 'back', 'shoulders']
    ELSE ARRAY[old.zone] END) AS z
)
WHERE acne_zones && ARRAY['tzone', 'jawline', 'body'];
-- acne_zones now holds: forehead | nose | cheeks | chin | jawline | neck | chest | shoulders | back | arms

-- 2 · Acne care, medication reminders and reminder settings on the profile
ALTER TABLE profiles
  ADD COLUMN IF NOT EXISTS care              TEXT CHECK (care IN ('tracking', 'otc', 'prescribed')),   -- NULL = not answered
  ADD COLUMN IF NOT EXISTS medication_name   VARCHAR(40) NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS medication_times  TIME[] NOT NULL DEFAULT '{}',          -- up to 3
  ADD COLUMN IF NOT EXISTS remind_checkin    BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS remind_checkin_at TIME NOT NULL DEFAULT '20:00',
  ADD COLUMN IF NOT EXISTS remind_meds       BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS remind_monthly    BOOLEAN NOT NULL DEFAULT true,
  ADD CONSTRAINT medication_times_max3 CHECK (cardinality(medication_times) <= 3);

-- 3 · CDLQI questionnaire results (10 answers scored 0–3, total 0–30)
CREATE TABLE IF NOT EXISTS cdlqi_results (
  id           TEXT PRIMARY KEY,
  user_id      UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  taken_on     DATE NOT NULL,
  school_week  BOOLEAN NOT NULL DEFAULT true,          -- question 7: school (true) or holidays (false)
  answers      SMALLINT[] NOT NULL CHECK (cardinality(answers) = 10 AND 0 <= ALL(answers) AND 3 >= ALL(answers)),
  total        SMALLINT NOT NULL CHECK (total BETWEEN 0 AND 30),
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  is_demo      BOOLEAN NOT NULL DEFAULT false,
  UNIQUE (user_id, taken_on)                           -- one result per day, like the app
);
CREATE INDEX IF NOT EXISTS cdlqi_results_user_date ON cdlqi_results (user_id, taken_on);

COMMIT;
