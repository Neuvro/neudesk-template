// A live collection's pages (neudesk.json `live`, Neudesk's site guide 3.6) are the pages the build makes: builds the site
// with its posts live, runs its Worker here with a database holding the published posts, and compares every page that
// shows one with the same page of the build in dist/, words, pictures, head and headers. Then what only a live page does:
// an item published, moved to another address and taken down shows at once, with no build.
//   npm run build:files && npm run check:live
import { spawn, spawnSync } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const OUT = "dist-live", PORT = 8799, BASE = `http://127.0.0.1:${PORT}`, state = mkdtempSync(join(tmpdir(), "live-"));
const CONFIG = `${OUT}/server/wrangler.json`;
const run = (args, env = {}) => {
  const r = spawnSync("npx", args, { encoding: "utf8", env: { ...process.env, ...env } });
  if (r.status !== 0) { console.error(`${args.join(" ")}\n${r.stdout}\n${r.stderr}`); process.exit(1); }
  return r.stdout;
};
const problems = [];
const same = (what, a, b) => { if (a !== b) { const i = [...a].findIndex((c, j) => c !== b[j]); problems.push(`${what}: built ${JSON.stringify(a.slice(Math.max(0, i - 60), i + 120))}, live ${JSON.stringify(b.slice(Math.max(0, i - 60), i + 120))}`); } };

run(["astro", "build", "--outDir", OUT], { SITE_LIVE: "posts" });
const d1 = (...args) => run(["wrangler", "d1", ...args, "--local", "--persist-to", state, "-c", CONFIG], { CI: "1" });
d1("migrations", "apply", "NEUDESK_DB");
const quote = x => (x === null ? "NULL" : `'${String(x).replaceAll("'", "''")}'`);
/** What a release from Neudesk writes for a post. */
const write = p => `INSERT INTO nd_items (collection, id, slug, title, day, type, place, data, release) VALUES ('posts', ${quote(p.id)}, ${quote(p.slug)}, ${quote(p.title)}, ${quote(p.date)}, ${quote(p.type)}, NULL, ${quote(JSON.stringify(p))}, 1)
  ON CONFLICT (collection, id) DO UPDATE SET slug = excluded.slug, title = excluded.title, day = excluded.day, type = excluded.type, data = excluded.data;`;
const sql = text => { const f = join(state, "release.sql"); writeFileSync(f, `UPDATE nd_state SET writing = 1;\n${text}\nUPDATE nd_state SET writing = 0;\n`); d1("execute", "NEUDESK_DB", "--file", f, "-y"); };
const posts = readdirSync("src/content/posts").map(f => JSON.parse(readFileSync(`src/content/posts/${f}`, "utf8"))).filter(p => p.status === "published");

const serve = async () => {
  const child = spawn("npx", ["wrangler", "dev", "-c", CONFIG, "--port", String(PORT), "--persist-to", state, "--var", "ACCESS_REQUIRED:false", "--show-interactive-dev-session=false"], { stdio: ["ignore", "pipe", "pipe"], detached: true });
  let said = "";
  child.stdout.on("data", d => (said += d)); child.stderr.on("data", d => (said += d));
  for (let i = 0; i < 120; i++) { try { await fetch(`${BASE}/robots.txt`); return { stop: () => { try { process.kill(-child.pid); } catch { /* gone */ } }, said: () => said }; } catch { await new Promise(r => setTimeout(r, 250)); } }
  console.error(said); process.exit(1);
};
const get = async path => { const r = await fetch(BASE + path, { redirect: "manual" }); return { status: r.status, headers: r.headers, text: await r.text() }; };
/** The page without what a build names by its own content: the names of its script and style files, and how many style files its rules are cut into. */
const plain = html => html.replace(/\/_astro\/[^"' ]+\.(css|js)/g, "/_astro/file.$1").replace(/(<link rel="stylesheet" href="\/_astro\/file\.css">)+/g, "<!-- style files -->");
/** The rules of a page's style files, each by its selector: the builds may cut the files differently, never leave one out. */
const rules = (html, read) => new Set([...html.matchAll(/<link rel="stylesheet" href="([^"]+)">/g)].flatMap(([, f]) => [...read(f).matchAll(/([^{};]+)\{/g)].map(m => m[1].trim())));
const built = p => readFileSync(`dist${p.endsWith("/") ? `${p}index.html` : p}`, "utf8");

let site = await serve();
/** A release lets every page with a post go, so it's asked for again. */
const release = async text => {
  site.stop();
  await new Promise(r => setTimeout(r, 500));
  rmSync(join(state, "v3/cache"), { recursive: true, force: true });
  sql(text);
  site = await serve();
};
try {
  const { regions } = JSON.parse(readFileSync("src/config/regions.json", "utf8"));
  const pages = [...regions.flatMap(r => [r.prefix, `${r.prefix}journal/`, ...posts.map(p => `${r.prefix}journal/${p.slug}/`)]), "/sitemap.xml"];
  // Before Neudesk's first items arrive, the pages show the site's own files.
  for (const p of ["/", "/journal/", `/journal/${posts[0].slug}/`, "/sitemap.xml"]) { const at = await get(p); if (at.status !== 200) problems.push(`${p}: answered ${at.status} with no items yet`); else same(`${p} with no items yet`, plain(built(p)), plain(at.text)); }
  await release(posts.map(write).join("\n"));

  const other = await get("/contact/");
  for (const p of pages) {
    const at = await get(p);
    if (at.status !== 200) { problems.push(`${p}: answered ${at.status}`); continue; }
    same(p, plain(built(p)), plain(at.text));
    const has = rules(at.text, f => readFileSync(`${OUT}/client${f}`, "utf8")), lost = [...rules(built(p), f => readFileSync(`dist${f}`, "utf8"))].filter(s => !has.has(s));
    if (lost.length) problems.push(`${p}: the live page has no style for ${lost.slice(0, 3).join(" | ")}`);
    for (const h of ["content-security-policy", "permissions-policy", "referrer-policy", "x-content-type-options", "strict-transport-security", "x-robots-tag"]) if (at.headers.get(h) !== other.headers.get(h)) problems.push(`${p}: ${h} is ${at.headers.get(h)}, a built page's ${other.headers.get(h)}`);
    for (const [, src] of at.text.matchAll(/(?:src|href|content)="([^"]*\/_astro\/[^"]+)"/g)) { const path = new URL(src, BASE).pathname; if ((await fetch(BASE + path)).status !== 200) problems.push(`${p}: ${path} isn't there`); }
  }
  for (const p of pages.filter(p => p.endsWith("/") && p !== "/")) {
    const bare = await get(p.slice(0, -1));
    if (bare.status < 300 || bare.status > 399 || new URL(bare.headers.get("location") ?? "/", BASE).pathname !== p) problems.push(`${p.slice(0, -1)}: answered ${bare.status} ${bare.headers.get("location")}, not on to ${p}`);
  }
  const missing = await get("/journal/no-such-post/");
  if (missing.status !== 404 || missing.text !== (await get("/no-such-page/")).text) problems.push(`/journal/no-such-post/: answered ${missing.status}, or another page than the site's own`);

  const [first, second] = posts;
  await release([write({ ...first, slug: "sample-moved", title: "Sample title, changed" }), `DELETE FROM nd_items WHERE collection = 'posts' AND id = ${quote(second.id)};`, write({ ...first, id: 99, slug: "sample-new", title: "Sample post, added", cover: "sample-not-built.jpg" })].join("\n"));
  const list = (await get("/journal/")).text;
  if (!list.includes("Sample title, changed") || !list.includes("Sample post, added") || list.includes(`/journal/${second.slug}/`)) problems.push("/journal/: doesn't show what was published after the build");
  if ((await get("/journal/sample-new/")).status !== 200) problems.push("/journal/sample-new/: a post added after the build, with a picture the build doesn't have, isn't there");
  if ((await get(`/journal/${second.slug}/`)).status !== 404) problems.push(`/journal/${second.slug}/: a post taken down is still there`);
  for (const r of regions) {
    const old = await get(`${r.prefix}journal/${first.slug}/`);
    if (old.status !== 301 || new URL(old.headers.get("location") ?? "/", BASE).pathname !== `${r.prefix}journal/sample-moved/`) problems.push(`${r.prefix}journal/${first.slug}/: answered ${old.status} ${old.headers.get("location")}, not a 301 to the post's new address`);
  }
  const map = (await get("/sitemap.xml")).text;
  if (!map.includes("/journal/sample-new/") || map.includes(`/journal/${second.slug}/`)) problems.push("/sitemap.xml: isn't the posts' own");
} finally { site.stop(); rmSync(state, { recursive: true, force: true }); }
if (problems.length) { console.error(`live pages:\n- ${problems.join("\n- ")}`); process.exit(1); }
console.log("live: every page with a post is the built one, and shows what's published after the build");
