-- Member profile answers (member home at /profile). Shared with the lead nurturing plan's data model:
-- trips live in member_trips (one row per city a member is planning); other answers are columns on member_user.
CREATE TABLE IF NOT EXISTS member_trips (
  id BIGSERIAL PRIMARY KEY,
  member_id TEXT NOT NULL REFERENCES member_user(id) ON DELETE CASCADE,
  city TEXT NOT NULL,
  trip_start DATE,
  trip_end DATE,
  source TEXT NOT NULL DEFAULT 'stated',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
-- Rough timing when exact dates aren't given: next-month, 2-3-months, later-this-year or exact.
ALTER TABLE member_trips ADD COLUMN IF NOT EXISTS timing TEXT;
CREATE INDEX IF NOT EXISTS member_trips_member_idx ON member_trips (member_id, updated_at DESC);

ALTER TABLE member_user
  ADD COLUMN IF NOT EXISTS party_type TEXT,
  ADD COLUMN IF NOT EXISTS budget_band TEXT,
  ADD COLUMN IF NOT EXISTS interests TEXT[],
  ADD COLUMN IF NOT EXISTS travel_concern TEXT,
  ADD COLUMN IF NOT EXISTS home_city TEXT,
  ADD COLUMN IF NOT EXISTS trip_undecided_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS profile_updated_at TIMESTAMPTZ;
