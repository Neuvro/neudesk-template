-- Consent log: one row per cookie decision, written by the Worker (worker/consent.ts).
-- No IP address, no user agent, nothing a visitor typed. The consent ID is random, made in the visitor's browser.
CREATE TABLE consent (
  consent_id     TEXT PRIMARY KEY,                                         -- random, from the browser
  decided_at     TEXT NOT NULL,                                            -- UTC, ISO 8601, set by the Worker
  banner_version TEXT NOT NULL,
  policy_version TEXT NOT NULL,
  country        TEXT,                                                     -- two letters from Cloudflare, or null
  rule_set       TEXT NOT NULL,                                            -- which consent rules the banner applied
  analytics      INTEGER NOT NULL CHECK (analytics IN (0, 1)),
  marketing      INTEGER NOT NULL CHECK (marketing IN (0, 1)),
  method         TEXT NOT NULL CHECK (method IN ('accept', 'reject', 'custom', 'gpc')),
  gpc            INTEGER NOT NULL CHECK (gpc IN (0, 1)),                   -- Global Privacy Control was on
  replaces       TEXT,                                                     -- the earlier decision this one replaced
  withdrawn_at   TEXT                                                      -- set when a later decision replaced this one
);
CREATE INDEX consent_decided_at ON consent (decided_at);
CREATE INDEX consent_replaces ON consent (replaces);
