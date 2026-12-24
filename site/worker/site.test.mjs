// Tests for the site's own Worker (worker/index.ts, composed from @neudesk-app/worker): node --test worker/
// The package's own tests cover each part case by case (Access tokens, the staging gate's limits, the consent log's
// shape, withdrawal, retention and deletion, the log lines). These hold what only the site has: that its Worker is
// composed with all four in place, and that the D1 migrations its deploys apply make what the package writes to: the
// consent log of format 1 (0001) and format 2's columns and daily counts (0002), in that order.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { COLUMNS, sha256Hex, GATE_COOKIE } from "@neudesk-app/worker";
import worker from "./index.ts";

const ORIGIN = "https://www.example.test";
const VISITOR = { "User-Agent": "Mozilla/5.0 Test", "CF-Connecting-IP": "203.0.113.7", "cf-ray": "8a1b2c3d4e5f6789-LHR", Cookie: "site_choice=uk" };
const ASSETS = { fetch: async () => new Response("page", { status: 200 }) };
const OPEN = { ASSETS, ACCESS_REQUIRED: "false", NOINDEX: "true" };

const site = new URL("..", import.meta.url);
const pkgSql = new URL("node_modules/@neudesk-app/worker/sql/", site);
const sqlIn = dir => readdirSync(dir).filter(f => f.endsWith(".sql")).sort().map(f => readFileSync(new URL(f, dir), "utf8")).join("\n");

/** What a schema makes, in effect: each table's columns (name, type, not null, default, key) and each index's columns. */
function schema(sql) {
  const db = new DatabaseSync(":memory:");
  db.exec(sql);
  const out = {};
  for (const { name } of db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name").all()) {
    out[name] = {
      columns: db.prepare(`PRAGMA table_info(${name})`).all().map(c => [c.name, c.type, c.notnull, c.dflt_value, c.pk]),
      indexes: db.prepare(`PRAGMA index_list(${name})`).all().map(i => [i.name, i.unique, db.prepare(`PRAGMA index_info(${i.name})`).all().map(c => c.name)]).sort(),
      checks: (db.prepare("SELECT sql FROM sqlite_master WHERE name = ?").get(name).sql.match(/CHECK \([^)]*\)/g) ?? []).sort(),
    };
  }
  return out;
}

// The parts of the D1 binding the Worker uses: prepare().bind().run(), batch() in one transaction.
function d1() {
  const db = new DatabaseSync(":memory:");
  db.exec(sqlIn(new URL("migrations/", site)));
  const stmt = (sql, args = []) => ({
    bind: (...a) => stmt(sql, a),
    run: async () => { const r = db.prepare(sql).run(...args); return { success: true, meta: { changes: Number(r.changes) } }; },
  });
  return { raw: db, prepare: sql => stmt(sql), batch: async list => { db.exec("BEGIN"); try { const o = []; for (const s of list) o.push(await s.run()); db.exec("COMMIT"); return o; } catch (e) { db.exec("ROLLBACK"); throw e; } } };
}

async function call(path, env, { method = "GET", headers = {}, body, country } = {}) {
  const r = new Request(ORIGIN + path, { method, headers, body });
  if (country) Object.defineProperty(r, "cf", { value: { country } });
  const logged = [], was = console.log;
  console.log = (...a) => logged.push(a.join(" "));
  try { return { res: await worker.fetch(r, env), logged }; } finally { console.log = was; }
}

test("Access: refuses without a token unless ACCESS_REQUIRED is exactly \"false\", with the Worker's own headers", async () => {
  for (const ACCESS_REQUIRED of [undefined, "", "true", "False", "no"]) {
    const { res } = await call("/", { ASSETS, ACCESS_REQUIRED, NOINDEX: "true" });
    assert.equal(res.status, 403, `ACCESS_REQUIRED=${ACCESS_REQUIRED}`);
    assert.equal(res.headers.get("Cache-Control"), "no-store");
    assert.equal(res.headers.get("Content-Security-Policy"), "default-src 'none'; frame-ancestors 'none'");
    assert.ok(res.headers.get("Permissions-Policy"));
  }
  const { res } = await call("/", OPEN);
  assert.equal(res.status, 200);
  assert.equal(res.headers.get("X-Robots-Tag"), "noindex, nofollow");
});

test("the staging gate: on with STAGING_GATE \"password\", after Access, closed until a password is set", async () => {
  const gated = { ...OPEN, STAGING_GATE: "password" };
  assert.equal((await call("/", gated)).res.status, 403, "no password set yet: closed");
  assert.equal((await call("/", { ...gated, ACCESS_REQUIRED: "true", STAGING_PASSWORD_SHA256: await sha256Hex("pw") })).res.status, 403, "Access first");
  const env = { ...gated, STAGING_PASSWORD_SHA256: await sha256Hex("abcde-fghjk") };
  const ask = await call("/pricing/", env);
  assert.equal(ask.res.status, 401);
  assert.match(await ask.res.text(), /name="password"/);
  assert.equal((await call("/pricing/", env, { headers: { Cookie: `${GATE_COOKIE}=abcde-fghjk` } })).res.status, 200);
  assert.equal((await call("/pricing/", { ...OPEN, STAGING_PASSWORD_SHA256: env.STAGING_PASSWORD_SHA256 })).res.status, 200, "production has no gate");
});

test("the consent log: the deploys' migrations make exactly the package's columns, the same as the package's own", () => {
  const db = d1();
  assert.deepEqual(db.raw.prepare("PRAGMA table_info(consent)").all().map(c => c.name), COLUMNS);
  assert.deepEqual(readdirSync(new URL("migrations/", site)).sort(), ["0001_consent.sql", "0002_consent_v2.sql"]);
  const pkg = ["0001_consent.sql", "0002_consent_v2.sql"].map(f => readFileSync(new URL(f, pkgSql), "utf8")).join("\n");
  assert.deepEqual(schema(sqlIn(new URL("migrations/", site))), schema(pkg));
});

test("the live items' database: the deploys' migrations are the packages' own, in their order", () => {
  const of = (name, f) => readFileSync(new URL(`node_modules/@neudesk-app/${name}/sql/${f}`, site), "utf8");
  const mine = new URL("migrations-neudesk/", site);
  assert.deepEqual(readdirSync(mine).sort().map(f => readFileSync(new URL(f, mine), "utf8")), [of("worker", "0003_neudesk.sql"), of("content", "0001_content.sql"), of("media", "0001_media.sql"), of("media", "0002_video.sql")]);
});

test("Neudesk's own addresses are closed until the site is connected", async () => {
  for (const path of ["/api/neudesk/content/state", "/api/neudesk/media/list"]) {
    const { res } = await call(path, OPEN, { method: "POST", body: "{}" });
    assert.ok([401, 403, 404, 503].includes(res.status), `${path}: ${res.status}`);
  }
});

test("the staging gate's store: the deploys' migration makes the same table as the package's", () => {
  assert.deepEqual(schema(sqlIn(new URL("migrations-gate/", site))), schema(readFileSync(new URL("staging-gate.sql", pkgSql), "utf8")));
});

test("POST /api/consent stores the fixed shape and nothing the visitor sent; another origin is refused", async () => {
  const db = d1(), env = { ...OPEN, CONSENT_DB: db };
  // Format 2's decision, as the consent runtime sends it (Neudesk's site guide 16.7).
  const body = JSON.stringify({ id: "0f8b2c4e-5a6d-4e7f-8a9b-0c1d2e3f4a5b", replaces: null, version: 1, rule: "everywhere", method: "reject", trigger: "banner", gpc: false,
    choices: { necessary: true, preferences: false, analytics: false, marketing: false } });
  const post = origin => call("/api/consent", env, { method: "POST", body, country: "GB", headers: { ...VISITOR, Origin: origin, "Content-Type": "application/json" } });
  assert.equal((await post("https://elsewhere.test")).res.status, 403);
  assert.equal(db.raw.prepare("SELECT COUNT(*) AS n FROM consent").get().n, 0);
  const { res, logged } = await post(ORIGIN);
  assert.equal(res.status, 204);
  assert.equal(res.headers.get("Set-Cookie"), null);
  const rows = db.raw.prepare("SELECT * FROM consent").all();
  assert.equal(rows.length, 1);
  assert.deepEqual(Object.keys(rows[0]), COLUMNS);
  assert.equal(rows[0].country, "GB"); assert.equal(rows[0].rule, "everywhere"); assert.equal(rows[0].method, "reject"); assert.equal(rows[0].trigger, "banner");
  assert.deepEqual(JSON.parse(rows[0].choices), { necessary: true, preferences: false, analytics: false, marketing: false });
  for (const bad of ["Mozilla", "203.0.113", "site_choice", "LHR"]) assert.ok(!JSON.stringify(rows).includes(bad), `row holds ${bad}`);
  assert.deepEqual(JSON.parse(logged[0]), { id: "8a1b2c3d4e5f6789", route: "api:consent", result: "ok", status: 204 });
  // Counted by day, rule, country and outcome: never the consent id or the address.
  const counts = db.raw.prepare("SELECT * FROM consent_daily").all();
  assert.deepEqual(counts.map(c => [c.rule, c.country, c.outcome, c.version, c.n]), [["everywhere", "GB", "reject", 1, 1]]);
  assert.ok(!JSON.stringify(counts).includes("0f8b2c4e"));
});

test("GET /api/consent/where: the country from Cloudflare, nothing stored, kept privately an hour", async () => {
  const { res } = await call("/api/consent/where", OPEN, { country: "DE", headers: VISITOR });
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { country: "DE", subdivision: null });
  assert.equal(res.headers.get("Cache-Control"), "private, max-age=3600");
  assert.equal(res.headers.get("Set-Cookie"), null);
});

test("the consent routes' rate limit (CONSENT_LIMIT): over it 429, nothing stored or counted", async () => {
  const db = d1(), env = { ...OPEN, CONSENT_DB: db, CONSENT_LIMIT: { limit: async () => ({ success: false }) } };
  const seen = await call("/api/consent/seen", env, { method: "POST", body: JSON.stringify({ version: 1, rule: "everywhere" }), headers: { ...VISITOR, Origin: ORIGIN, "Content-Type": "application/json" } });
  assert.equal(seen.res.status, 429);
  assert.equal(db.raw.prepare("SELECT COUNT(*) AS n FROM consent_daily").get().n, 0);
  const ok = await call("/api/consent/seen", { ...env, CONSENT_LIMIT: { limit: async () => ({ success: true }) } }, { method: "POST", body: JSON.stringify({ version: 1, rule: "everywhere" }), headers: { ...VISITOR, Origin: ORIGIN, "Content-Type": "application/json" } });
  assert.equal(ok.res.status, 204);
  assert.equal(db.raw.prepare("SELECT outcome, n FROM consent_daily").get().outcome, "shown");
});

test("GET /api/consent/stats: not there until the owner stores NEUDESK_STATS_KEY", async () => {
  assert.equal((await call("/api/consent/stats?from=2026-12-01&to=2026-12-21", { ...OPEN, CONSENT_DB: d1() })).res.status, 404);
});

test("the log line: id, route, result and status only; never the address, query, IP or where the visitor is", async () => {
  const { logged } = await call("/work/sample-project-one/?email=a%40b.test", OPEN, { headers: { ...VISITOR, Referer: "https://elsewhere.test/" }, country: "GB" });
  assert.equal(logged.length, 1);
  assert.deepEqual(JSON.parse(logged[0]), { id: "8a1b2c3d4e5f6789", route: "asset", result: "page", status: 200 });
  for (const bad of ["a%40b", "email", "sample-project", "203.0.113", "LHR", "GB", "Mozilla", "site_choice", "elsewhere"]) assert.ok(!logged[0].includes(bad), `log holds ${bad}`);
});
