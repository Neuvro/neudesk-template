// What people may do in Neudesk must build: neudesk.json offers each of these edits, so none may stop a publish or
// leave a page broken. One copy of the site gets them all, and both builds are read.
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { fileURLToPath } from "node:url";

const site = fileURLToPath(new URL("..", import.meta.url));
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
const page = (path, dist = "dist") => readFileSync(at(dist, path, "index.html"), "utf8");

before(() => {
  root = mkdtempSync(join(tmpdir(), "site-edits-"));
  cpSync(site, at(), { recursive: true, filter: f => !["node_modules", "dist", "dist-review", ".astro", ".cache", ".wrangler"].includes(basename(f)) });
  // .gitignore too: Tailwind reads every file it doesn't name, a build's own output included.
  for (const f of ["neudesk.json", ".gitignore"]) cpSync(join(site, "..", f), join(root, f));
  // The review build names the commit it's of.
  const git = (...args) => execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.com", "-c", "commit.gpgsign=false", ...args], { cwd: root, stdio: "pipe" });
  git("init", "-q"); git("commit", "-qm", "a copy", "--allow-empty");
  symlinkSync(join(site, "node_modules"), at("node_modules"), "junction");
  // The hero taken out of one page, and hidden on the other.
  edit("pages/home.json", d => { d.sections = d.sections.filter(s => s.section !== "hero"); });
  edit("pages/landing.json", d => { d.sections.find(s => s.section === "hero").hidden = true; });
  run("node_modules/astro/bin/astro.mjs", "build");
  run("scripts/build-review.mjs");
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
