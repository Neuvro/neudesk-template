-- The site link (@neudesk-app/worker/link): Neudesk's signed requests to this site. In the database bound as NEUDESK_DB,
-- in the EU, in the site owner's own account. Not the consent log's database: that one stays as it is.
-- A write's token is used once: its id is kept until it has expired for certain.
CREATE TABLE IF NOT EXISTS link_used (
  jti  TEXT PRIMARY KEY,
  till INTEGER NOT NULL                                                  -- seconds; past it the row can go
);
-- What was asked and by which of Neudesk's people (an id that differs for each project, never a name or email), so the
-- owner and Neudesk can each see a request the other doesn't know. Never what was sent or answered.
CREATE TABLE IF NOT EXISTS link_log (
  jti    TEXT PRIMARY KEY,
  at     INTEGER NOT NULL,                                               -- seconds
  scope  TEXT NOT NULL,
  who    TEXT NOT NULL,
  role   TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS link_log_at ON link_log (at);
