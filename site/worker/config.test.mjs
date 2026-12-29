// Tests for the Worker configs: node --test worker/
// Production and staging, behind Access and unindexed until launch (scripts/launched.json; staging always), with the
// Worker in front of every path so nothing is served without a login. scripts/guard.mjs checks the same before every deploy.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";

// JSONC: drop // comments outside strings, then parse.
const jsonc = f => JSON.parse(readFileSync(new URL(`../${f}`, import.meta.url), "utf8").replace(/("(?:\\.|[^"\\])*")|\/\/[^\n]*/g, (m, str) => str ?? ""));
const production = jsonc("wrangler.production.jsonc");
const { launched } = JSON.parse(readFileSync(new URL("../../scripts/launched.json", import.meta.url), "utf8"));

test("two Worker configs: production, and staging named after it with -staging (Neudesk's site guide, 9.8)", () => {
  const configs = readdirSync(new URL("..", import.meta.url)).filter(f => /^wrangler\..*\.jsonc$/.test(f)).sort();
  assert.deepEqual(configs, ["wrangler.production.jsonc", "wrangler.staging.jsonc"]);
  assert.match(production.name, /^[a-z0-9][a-z0-9-]*$/);
  assert.equal(jsonc("wrangler.staging.jsonc").name, `${production.name}-staging`);
});

test("staging: behind Access and the staging password, unindexed, the Worker on every path, its own databases and limit", () => {
  const staging = jsonc("wrangler.staging.jsonc");
  assert.deepEqual(staging.vars, { ACCESS_REQUIRED: "true", NOINDEX: "true", STAGING_GATE: "password" });
  assert.equal(staging.assets.run_worker_first, true);
  assert.equal(staging.routes, undefined);
  assert.deepEqual(staging.d1_databases.map(d => [d.binding, d.database_name, d.database_id]), [["CONSENT_DB", `${staging.name}-consent`, "local"], ["GATE_DB", `${staging.name}-gate`, "local"]]);
  assert.deepEqual(staging.ratelimits.map(r => [r.name, r.simple.limit, r.simple.period]), [["GATE_LIMIT", 5, 60], ["CONSENT_LIMIT", 30, 60]]);
  assert.equal(staging.triggers, undefined);
  assert.equal(staging.preview_urls, false);
  assert.equal(staging.observability.logs.invocation_logs, false);
});

test("production is public only once launched.json says so; the Worker on every path, no preview address, no invocation logs", () => {
  assert.equal(production.vars.ACCESS_REQUIRED, launched ? "false" : "true");
  assert.equal(production.vars.NOINDEX, launched ? "false" : "true");
  assert.equal(production.assets.run_worker_first, true);
  if (!launched) assert.equal(production.routes, undefined);
  assert.equal(production.preview_urls, false);
  assert.equal(production.observability.logs.invocation_logs, false);
});

test("consent log: its own EU database by name, never by a committed id", () => {
  assert.equal(production.d1_databases.length, 1);
  const [db] = production.d1_databases;
  assert.equal(db.binding, "CONSENT_DB");
  assert.equal(db.database_id, "local");
  assert.equal(db.migrations_dir, "migrations");
  assert.equal(db.database_name, `${production.name}-consent`);
  assert.deepEqual(production.triggers.crons, ["17 3 * * *"]);
  assert.deepEqual(production.ratelimits.map(r => [r.name, r.simple.limit, r.simple.period]), [["CONSENT_LIMIT", 30, 60]]);
  assert.equal(production.vars.CONSENT_RETENTION_DAYS, undefined);
});

test("rate limit namespaces: each its own number, never shared between the Workers", () => {
  const ids = [production, jsonc("wrangler.staging.jsonc")].flatMap(c => c.ratelimits.map(r => r.namespace_id));
  assert.equal(new Set(ids).size, ids.length);
  for (const id of ids) assert.match(id, /^[1-9][0-9]*$/);
});

test("the generated deploy configs, which hold the real database id, are never committed", () => {
  const ignore = readFileSync(new URL("../../.gitignore", import.meta.url), "utf8").split("\n");
  assert.ok(ignore.includes("site/wrangler.*.deploy.json"));
});
