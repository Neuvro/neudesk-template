// The deploy guard (guard.mjs), run on copies of the two Worker configs with one thing wrong in each: it's what stands
// between a slip in a config and a site anyone can open.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const guard = fileURLToPath(new URL("./guard.mjs", import.meta.url));
const P = "wrangler.production.jsonc", S = "wrangler.staging.jsonc";
const read = f => JSON.parse(readFileSync(new URL(`../site/${f}`, import.meta.url), "utf8").replace(/("(?:\\.|[^"\\])*")|\/\/[^\n]*/g, (m, str) => str ?? ""));
/** What the guard says of these configs: null when it lets them through. */
function refused(change = () => {}, { launched = false, more = [] } = {}) {
  const root = mkdtempSync(join(tmpdir(), "guard-"));
  const c = { [P]: read(P), [S]: read(S) };
  Object.assign(c[P].vars, { ACCESS_REQUIRED: String(launched !== true), NOINDEX: String(launched !== true) });
  delete c[P].routes;
  change(c[P], c[S], c);
  try {
    for (const d of ["site", "scripts"]) mkdirSync(join(root, d));
    writeFileSync(join(root, "scripts/launched.json"), JSON.stringify({ launched }));
    for (const [f, v] of Object.entries(c)) writeFileSync(join(root, "site", f), JSON.stringify(v));
    for (const f of more) writeFileSync(join(root, "site", f), JSON.stringify(c[P]));
    const r = spawnSync(process.execPath, [guard, root], { encoding: "utf8" });
    return r.status === 0 ? null : r.stderr;
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

test("the site's own configs pass, before launch and after it", () => {
  assert.equal(refused(), null);
  assert.equal(refused(undefined, { launched: true }), null);
});

test("before launch: Access off, or its value missing or mistyped, indexable, or a route is refused, on either Worker", () => {
  for (const pick of [(p, s) => p, (p, s) => s]) {
    assert.match(refused((p, s) => { pick(p, s).vars.ACCESS_REQUIRED = "false"; }), /Access is off/);
    assert.match(refused((p, s) => { delete pick(p, s).vars.ACCESS_REQUIRED; }), /Access is off/);
    assert.match(refused((p, s) => { pick(p, s).vars.NOINDEX = "false"; }), /indexable/);
    assert.match(refused((p, s) => { pick(p, s).routes = [{ pattern: "www.example.com", custom_domain: true }]; }), /has a route/);
    assert.match(refused((p, s) => { pick(p, s).assets.run_worker_first = false; }), /without the Access check/);
    assert.match(refused((p, s) => { pick(p, s).account_id = "0"; }), /names an account/);
  }
  assert.match(refused(p => { p.vars.ACCESS_REQUIRED = p.vars.NOINDEX = "false"; }), /Access is off[\s\S]*indexable/);
});

test("launched: production is open on both counts and may name its domain; staging stays private", () => {
  const launched = { launched: true };
  assert.equal(refused(p => { p.routes = [{ pattern: "www.example.com", custom_domain: true }]; }, launched), null);
  assert.match(refused(p => { p.vars.ACCESS_REQUIRED = "true"; }, launched), /still behind Access/);
  assert.match(refused(p => { p.vars.NOINDEX = "true"; }, launched), /still hidden from search/);
  assert.match(refused((p, s) => { s.vars.ACCESS_REQUIRED = "false"; }, launched), /staging\.jsonc: Access is off/);
  assert.match(refused((p, s) => { s.vars.NOINDEX = "false"; }, launched), /staging\.jsonc: indexable/);
  assert.match(refused((p, s) => { s.routes = [{ pattern: "staging.example.com" }]; }, launched), /staging\.jsonc: has a route/);
  assert.match(refused(undefined, { launched: "true" }), /says true or false/);
});

test("staging always asks for its password", () => {
  for (const launched of [false, true]) assert.match(refused((p, s) => { delete s.vars.STAGING_GATE; }, { launched }), /no staging password/);
});

test("names and numbers: the Workers', their databases' and their limits' own", () => {
  assert.match(refused((p, s) => { s.name = "another-staging"; }), /isn't "/);
  assert.match(refused(p => { p.name = "Not A Name"; }), /isn't a Worker name/);
  assert.match(refused(p => { p.d1_databases[0].database_name = "another-consent"; }), /isn't named after its Worker/);
  assert.match(refused((p, s) => { s.ratelimits[0].namespace_id = p.ratelimits[0].namespace_id; }), /a number of its own/);
  assert.match(refused((p, s) => {
    for (const [c, name] of [[p, "sample-site"], [s, "sample-site-staging"]]) { for (const d of c.d1_databases) d.database_name = d.database_name.replace(c.name, name); c.name = name; }
    p.ratelimits[0].namespace_id = "5102";
  }), /keeps the template's namespace_id/);
  assert.match(refused(undefined, { more: ["wrangler.other.jsonc"] }), /expected wrangler\.production\.jsonc and/);
  assert.match(refused((p, s, all) => { delete all[S]; }), /expected wrangler\.production\.jsonc and/);
});
