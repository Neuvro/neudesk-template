-- The staging gate's wrong tries (worker/staging-gate.ts): a hash of the network, never an address, and when. Kept one
-- hour; ten in an hour lock that network out for 15 minutes.
CREATE TABLE gate_failures (
  network TEXT NOT NULL,
  at INTEGER NOT NULL
);
CREATE INDEX gate_failures_network ON gate_failures (network, at);
