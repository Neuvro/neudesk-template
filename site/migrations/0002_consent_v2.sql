-- The cookie manager (format 2 of the consent file, @neudesk-app/worker 0.2): additive only, so a format 1 site's rows
-- and its Worker keep working before and after it runs.
-- A format 2 decision's own fields beside format 1's (the version as both versions, the rule as the rule set):
ALTER TABLE consent ADD COLUMN choices TEXT;                             -- JSON: each category's id and true or false
ALTER TABLE consent ADD COLUMN rule TEXT;                                -- the location rule the banner applied
ALTER TABLE consent ADD COLUMN trigger TEXT CHECK (trigger IS NULL OR trigger IN ('banner', 'settings', 'gpc'));

-- The banner's counts: banners, never people. One row per day, rule, country, outcome and version, with a number.
-- No IP address, no consent ID, nothing a visitor sent but the rule and version. Rows are deleted after 400 days.
CREATE TABLE consent_daily (
  day     TEXT NOT NULL,                                                 -- UTC, YYYY-MM-DD
  rule    TEXT NOT NULL,
  country TEXT NOT NULL,                                                 -- two letters from Cloudflare, or '' unknown
  outcome TEXT NOT NULL CHECK (outcome IN ('shown', 'accept', 'reject', 'custom', 'gpc', 'settings')),
  version INTEGER NOT NULL,
  n       INTEGER NOT NULL,
  PRIMARY KEY (day, rule, country, outcome, version)
);
