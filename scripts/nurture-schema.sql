-- Lead nurturing: one row per marketing email sent to a member (O1, O2, NYC-1 ...), so each email goes
-- out once and the daily job can see what a member has had. Email events (clicks) go to member_events.
CREATE TABLE IF NOT EXISTS email_sends (
  id         BIGSERIAL PRIMARY KEY,
  member_id  TEXT NOT NULL REFERENCES member_user(id) ON DELETE CASCADE,
  email_id   TEXT NOT NULL,
  sent_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (member_id, email_id)
);
CREATE INDEX IF NOT EXISTS email_sends_member_idx ON email_sends (member_id, sent_at DESC);
