// The review Worker (worker/review.ts, Neudesk's site guide 3.6): builds it with the posts live, runs it here with a
// database holding the published posts, and asks it for pages as Neudesk does, signed with a key made for this run. Every
// page that shows a post is the review build's own, keys included; a draft shows on it; and nobody else gets an answer.
//   npm run build:review && npm run check:draft
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { randomUUID, webcrypto } from "node:crypto";
import { convertV4MiniflareOptions, Miniflare, Response } from "miniflare";
import { unstable_splitSqlQuery } from "wrangler";

const run = (args, env = {}) => {
  const r = spawnSync("npx", args, { encoding: "utf8", env: { ...process.env, ...env } });
  if (r.status !== 0) { console.error(`${args.join(" ")}\n${r.stdout}\n${r.stderr}`); process.exit(1); }
};
const build = spawnSync("node", ["scripts/build-draft.mjs"], { encoding: "utf8", env: { ...process.env, SITE_LIVE: "posts" } });
if (build.status !== 0) { console.error(build.stdout, build.stderr); process.exit(1); }
run(["wrangler", "deploy", "--dry-run", "--outdir", "dist-draft/bundle", "-c", "dist-draft/server/wrangler.json"]);

const BASE = "https://nd-template-review.sample.workers.dev", PROJECT = "prj_sample01", DRAW = "/api/neudesk/content/draw", ISSUER = "https://next.neudesk.app/site-link";
const ALG = { name: "ECDSA", namedCurve: "P-256" }, pair = await webcrypto.subtle.generateKey(ALG, true, ["sign", "verify"]);
const { kty, crv, x, y } = await webcrypto.subtle.exportKey("jwk", pair.publicKey);
const c = JSON.parse(readFileSync("dist-draft/server/wrangler.json", "utf8")), dir = "dist-draft/bundle";
const files = readdirSync(dir, { recursive: true }).map(String).filter(f => /\.m?js$/.test(f)), entry = files.find(f => /^(?:review|entry|index)\.m?js$/.test(f)) ?? files[0];
const worker = new Miniflare(convertV4MiniflareOptions({
  modules: [entry, ...files.filter(f => f !== entry)].map(f => ({ type: "ESModule", path: join(dir, f) })), modulesRoot: dir,
  compatibilityDate: c.compatibility_date, compatibilityFlags: c.compatibility_flags, bindings: { NEUDESK_PROJECT: PROJECT, NEUDESK_LINK: "production" },
  d1Databases: ["NEUDESK_DB"],
  assets: { directory: "dist-draft/client", binding: "ASSETS", routerConfig: { invoke_user_worker_ahead_of_assets: true, has_user_worker: true }, assetConfig: { html_handling: "auto-trailing-slash", not_found_handling: "404-page" } },
  // Neudesk's public key, as it answers with it. The Worker may ask for nothing else.
  outboundService: r => (r.url === `${ISSUER}/jwks.json` ? Response.json({ keys: [{ kty, crv, x, y, kid: "sample" }] }) : new Response(null, { status: 599 })),
}));

const problems = [], b64 = v => Buffer.from(v).toString("base64url"), text = new TextEncoder();
/** What Neudesk asks: a page, with these drafts, signed for exactly that. */
async function ask(path, put = [], gone = [], scope = "content.draw") {
  const body = JSON.stringify({ path, put, gone }), now = Math.floor(Date.now() / 1000);
  const claims = { iss: ISSUER, sub: `nd:production:project:${PROJECT}`, aud: BASE, scope, htm: "POST", htu: DRAW, bh: b64(await webcrypto.subtle.digest("SHA-256", text.encode(body))), jti: randomUUID(), iat: now, exp: now + 60, act: { id: "p_0123456789abcdef", role: "editor" } };
  const said = [{ alg: "ES256", kid: "sample", typ: "nd-site+jwt" }, claims].map(v => b64(JSON.stringify(v))).join("."), signature = b64(await webcrypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, pair.privateKey, text.encode(said)));
  const r = await worker.dispatchFetch(BASE + DRAW, { method: "POST", body, headers: { authorization: `Bearer ${said}.${signature}` } }), answer = await r.text();
  return { http: r.status, ...(answer.startsWith("{") ? JSON.parse(answer) : { answer }) };
}
const item = p => ({ collection: "posts", id: String(p.id), slug: p.slug, title: p.title, day: p.date, type: p.type ?? null, place: null, data: p });
/** The page without what a build names by its own content: the names of its script and style files. */
const plain = html => html.replace(/\/_astro\/[^"' ]+\.(css|js)/g, "/_astro/file.$1");

try {
  const db = await worker.getD1Database("NEUDESK_DB");
  for (const f of readdirSync("migrations-neudesk").sort()) for (const sql of unstable_splitSqlQuery(readFileSync(`migrations-neudesk/${f}`, "utf8"))) await db.prepare(sql).run();
  const posts = readdirSync("src/content/posts").map(f => JSON.parse(readFileSync(`src/content/posts/${f}`, "utf8"))).filter(p => p.status === "published");
  await db.batch([db.prepare("UPDATE nd_state SET writing = 1"), ...posts.map(item).map(i => db.prepare("INSERT INTO nd_items (collection, id, slug, title, day, type, place, data, release) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)").bind(i.collection, i.id, i.slug, i.title, i.day, i.type, i.place, JSON.stringify(i.data))), db.prepare("UPDATE nd_state SET writing = 0")]);

  const { regions } = JSON.parse(readFileSync("src/config/regions.json", "utf8"));
  for (const p of [...regions.flatMap(r => [r.prefix, `${r.prefix}journal/`, ...posts.map(q => `${r.prefix}journal/${q.slug}/`)]), "/sitemap.xml"]) {
    const at = await ask(p), built = readFileSync(`dist-review${p.endsWith("/") ? `${p}index.html` : p}`, "utf8");
    if (at.http !== 200 || at.status !== 200) { problems.push(`${p}: answered ${at.http} ${at.status ?? at.error ?? at.answer}`); continue; }
    const a = plain(built), b = plain(at.body), i = [...a].findIndex((ch, j) => ch !== b[j]);
    if (a !== b) problems.push(`${p}: built ${JSON.stringify(a.slice(Math.max(0, i - 60), i + 120))}, drawn ${JSON.stringify(b.slice(Math.max(0, i - 60), i + 120))}`);
    for (const [, file] of at.body.matchAll(/(?:src|href)="(\/_astro\/[^"]+)"/g)) if (!existsSync(`dist-review${file}`)) problems.push(`${p}: ${file} isn't in the review build`);
  }
  const [first, second] = posts, added = item({ ...first, id: 999, slug: "sample-new", title: "Sample post, added" });
  const list = (await ask("/journal/", [added], [["posts", String(second.id)]])).body ?? "";
  if (!list.includes('data-nd-key="posts@999#title"') || list.includes(`/journal/${second.slug}/`)) problems.push("/journal/: doesn't show a draft added and one taken away");
  if ((await ask("/journal/sample-new/", [added])).status !== 200) problems.push("/journal/sample-new/: a draft has no page");
  if ((await ask("/journal/sample-new/")).status !== 404) problems.push("/journal/sample-new/: a draft was kept");
  if ((await ask("/contact/")).page !== false) problems.push("/contact/: drawn, and it has no live item");
  if ((await ask("/journal/", [], [], "content.release")).http !== 401) problems.push("a request signed for something else was answered");
  for (const p of ["/", "/journal/", "/__neudesk/keys.json", "/index.html"]) { const r = await worker.dispatchFetch(BASE + p); if (r.status !== 404) problems.push(`${p}: answered ${r.status} to a visitor`); await r.arrayBuffer(); }
  const open = await worker.dispatchFetch(BASE + DRAW, { method: "POST", body: JSON.stringify({ path: "/journal/", put: [], gone: [] }) });
  if (open.status !== 401) problems.push(`${DRAW}: answered ${open.status} with no signature`);
  await open.arrayBuffer();
} finally { await worker.dispose(); }
if (problems.length) { console.error(`drafts on live pages:\n- ${problems.join("\n- ")}`); process.exit(1); }
console.log("draft: every page with a post is the review build's own, drafts show on it, and only Neudesk is answered");
