-- Stage 5: activity log (notes/calls/emails/meetings) on contacts and deals
CREATE TABLE IF NOT EXISTS activities (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  contact_id  INTEGER REFERENCES contacts(id) ON DELETE CASCADE,
  deal_id     INTEGER REFERENCES deals(id) ON DELETE CASCADE,
  type        TEXT NOT NULL DEFAULT 'note',   -- note|call|email|meeting
  body        TEXT NOT NULL DEFAULT '',
  created_at  TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_activities_contact ON activities(contact_id);
CREATE INDEX IF NOT EXISTS idx_activities_deal ON activities(deal_id);
CREATE INDEX IF NOT EXISTS idx_activities_created ON activities(created_at);
