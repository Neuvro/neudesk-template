// What people may do in Neudesk must build: neudesk.json offers each of these edits, so none may stop a publish or
// leave a page broken. One copy of the site gets them all, and both builds are read. It's the site's code with the
// sample content in sample-site/, never the site's own: people change that every day in Neudesk, and a test that knew
// its words, its order or its addresses would stop their publish. Where the code asks for a new field
// (src/lib/schema.ts), add it there too.
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const site = fileURLToPath(new URL("..", import.meta.url));
const sample = fileURLToPath(new URL("sample-site", import.meta.url));
/** What people change in Neudesk (neudesk.json: content, media, downloads, site files, regions, design), and what a build makes. */
const NOT_CODE = ["src/content", "src/assets/img", "src/config/regions.json", "design/tokens.json", "public", "scripts/sample-site",
  "node_modules", "dist", "dist-review", ".astro", ".cache", ".wrangler"].map(p => join(site, p));
let root;
const at = (...p) => join(root, "site", ...p);
const edit = (file, change) => {
  const f = at("src/content", file), json = JSON.parse(readFileSync(f, "utf8"));
  change(json);
  writeFileSync(f, JSON.stringify(json, null, 1));
};
const run = (...args) => {
  try { return execFileSync(process.execPath, args, { cwd: at(), stdio: "pipe", encoding: "utf8", env: { ...process.env, NEUDESK_REVIEW: "", ASTRO_TELEMETRY_DISABLED: "1" } }); }
  catch (e) { throw new Error(`${args.join(" ")}\n${`${e.stdout}\n${e.stderr}`.trim().split("\n").slice(-15).join("\n")}`); }
};
const build = () => { run("node_modules/astro/bin/astro.mjs", "build"); run("scripts/build-review.mjs"); };
const page = (path, dist = "dist") => readFileSync(at(dist, path, "index.html"), "utf8");
const plain = html => html.replace(/&quot;|&#34;/g, '"').replace(/&#39;|&#x27;/g, "'").replace(/&amp;|&#38;/g, "&");
const links = html => [...html.matchAll(/<a\b[^>]*?\shref="([^"]*)"/g)].map(m => plain(m[1]));

before(() => {
  root = mkdtempSync(join(tmpdir(), "site-edits-"));
  cpSync(site, at(), { recursive: true, filter: f => !NOT_CODE.includes(f) });
  cpSync(sample, at(), { recursive: true });
  cpSync(join(site, "public/_headers"), at("public/_headers"));
  // A video and documents: only their names matter to a build.
  for (const f of ["src/assets/img/sample.mp4", "public/files/sample.pdf", "public/files/o'neill.pdf", "public/llms.txt"]) {
    mkdirSync(dirname(at(f)), { recursive: true });
    writeFileSync(at(f), "sample");
  }
  // .gitignore too: Tailwind reads every file it doesn't name, a build's own output included.
  for (const f of ["neudesk.json", ".gitignore"]) cpSync(join(site, "..", f), join(root, f));
  // The review build names the commit it's of.
  const git = (...args) => execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.com", "-c", "commit.gpgsign=false", ...args], { cwd: root, stdio: "pipe" });
  git("init", "-q"); git("commit", "-qm", "a copy", "--allow-empty");
  symlinkSync(join(site, "node_modules"), at("node_modules"), "junction");
  // The hero taken out of one page, and hidden on the other.
  edit("pages/home.json", d => { d.sections = d.sections.filter(s => s.section !== "hero"); });
  edit("pages/landing.json", d => { d.sections.find(s => s.section === "hero").hidden = true; });
  // A link of each kind Neudesk's link editor writes, in each place it's offered.
  edit("pages/home.json", d => {
    d.pricing_href = "tel:+1 555 0100";
    d.cta_primary.href = 'mailto:name@example.com?subject=Hello "there" & all';
    d.cta_secondary.href = "/files/o'neill.pdf";
  });
  edit("pages/landing.json", d => {
    d.hero_secondary_href = "https://www.example.com/a?b=c#d";
    d.pricing_href = "/llms.txt";
  });
  edit("globals/navigation.json", d => { d.items[0].link = { type: "external", to: "mailto:o'name@example.com" }; });
  edit("globals/footer.json", d => { d.columns[0].links[0].link = { type: "external", url: "tel:5550100" }; });
  // Three pages taken off the site.
  for (const p of ["work", "journal", "legal"]) edit(`pages/${p}.json`, d => { d.hidden = true; });
  build();
});
after(() => root && rmSync(root, { recursive: true, force: true }));

test("a page keeps one main heading whatever sections it has", () => {
  for (const f of ["", "uk", "landing", "uk/landing"]) assert.equal(page(f).match(/<h1\b/g)?.length, 1, f || "home");
  assert.match(page(""), /<h1 id="logos-title"/);
  assert.match(page("landing"), /<h1 id="features-title"/);
  run("node_modules/.bin/neudesk", "seo", "dist");
});

test("the two builds are the same page", () => {
  run("node_modules/.bin/neudesk", "compare", "dist", "dist-review");
});

test("a link goes wherever Neudesk's link editor can send it, the same in every region", () => {
  for (const r of ["", "uk"]) {
    const home = page(r), landing = page(join(r, "landing"));
    for (const href of ["tel:+1 555 0100", 'mailto:name@example.com?subject=Hello "there" & all', "/files/o'neill.pdf", "tel:5550100", "mailto:o'name@example.com"]) assert.ok(links(home).includes(href), `${r}: ${href}`);
    assert.ok(landing.includes('href="/llms.txt"'), r);
  }
});

test("a page off the site has no link left that the code made", () => {
  // Links held in content (a text, a button) are Neudesk's to change with the page.
  for (const r of ["", "/uk"]) for (const [f, lists] of [["", ["work", "journal", "legal"]], ["work/sample-project-one", ["work"]], ["journal/sample-article", ["journal"]], ["legal/privacy", ["legal"]]])
    for (const p of lists) assert.ok(!page(join(r, f)).includes(`href="${r}/${p}/"`), `${r}/${f}: ${p}`);
  // The review build keeps each, marked, for the person who took the page off.
  assert.match(page("work/sample-project-one", "dist-review"), /<a [^>]*href="\/work\/"[^>]*data-nd-hidden/);
});

test("a video with no controls has a Play button, and a page with every section hidden still has its heading", () => {
  edit("pages/landing.json", d => {
    d.sections.find(s => s.section === "hero").hidden = false;
    Object.assign(d.hero_image, { autoplay: false, controls: false });
  });
  edit("globals/site.json", d => { d.ui.film_play = "Sample play & more"; });
  edit("pages/home.json", d => { for (const s of d.sections) s.hidden = true; });
  build();
  const button = page("landing").match(/<button[^>]*data-film-toggle[\s\S]*?<\/button>/)?.[0];
  assert.ok(plain(button ?? "").includes(">Sample play & more<"), button ?? "no button");
  for (const f of ["", "uk"]) assert.equal(page(f).match(/<h1\b/g)?.length, 1, f || "home");
  run("node_modules/.bin/neudesk", "seo", "dist");
  run("node_modules/.bin/neudesk", "compare", "dist", "dist-review");
});
