// CI's "What this changes" (what-changed.sh), run on a small repository as CI sees one: which pull requests the checks
// that aren't about the change only report on, and which must pass every one. And that ci.yml asks it.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const script = fileURLToPath(new URL("./what-changed.sh", import.meta.url));
const home = "site/src/content/pages/home.json";

function changed(branch, files, sameRepo = "true") {
  const cwd = mkdtempSync(join(tmpdir(), "what-changed-"));
  const git = (...args) => execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.com", "-c", "commit.gpgsign=false", ...args], { cwd, stdio: "pipe" });
  const write = (f, text) => { mkdirSync(dirname(join(cwd, f)), { recursive: true }); writeFileSync(join(cwd, f), text); };
  try {
    git("init", "-q", "-b", "main");
    write(home, "before");
    git("add", "-A"); git("commit", "-qm", "before");
    git("switch", "-qc", "change");
    for (const f of files) write(f, "after");
    git("add", "-A"); git("commit", "-qm", "after");
    git("switch", "-q", "main"); git("merge", "-q", "--no-ff", "-m", "merge", "change");
    const out = execFileSync("bash", [script], { cwd, encoding: "utf8", env: { ...process.env, BRANCH: branch, SAME_REPO: sameRepo } });
    return Object.fromEntries(out.trim().split("\n").map(l => l.split("=")));
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
}

test("words, a picture and a file published in Neudesk: only reported on", () => {
  assert.deepEqual(changed("neudesk/p12", [home]), { publish: "true", consent: "false" });
  assert.equal(changed("neudesk/p12", ["site/src/assets/img/posts/été.jpg", "site/public/files/a.pdf", "site/public/robots.txt"]).publish, "true");
});

test("the consent file published in Neudesk: the consent scan still decides", () => {
  assert.deepEqual(changed("neudesk/p12", [home, "site/src/content/consent.json"]), { publish: "true", consent: "true" });
});

test("code, packages and workflows must pass every check, whatever the branch is called", () => {
  for (const f of ["site/package-lock.json", "site/package.json", "site/src/pages/index.astro", "site/worker/index.ts", ".github/workflows/ci.yml", "neudesk.json"])
    assert.equal(changed("neudesk/p12", [home, f]).publish, "false", f);
});

test("another branch, a package update of Neudesk's, a fork or a run by hand: every check decides", () => {
  for (const b of ["fix-words", "neudesk/update-3", "neudesk/p12-more", "neudesk/staging", ""])
    assert.deepEqual(changed(b, [home]), { publish: "false", consent: "true" }, b);
  assert.equal(changed("neudesk/p12", [home], "false").publish, "false");
});

test("ci.yml: the known vulnerabilities stop a code change and only report on a publish", () => {
  const ci = readFileSync(new URL("../.github/workflows/ci.yml", import.meta.url), "utf8");
  const step = ci.split(/\n(?= {6}- )/).find(s => s.includes("npm audit"));
  assert.match(step, /continue-on-error: \$\{\{ steps\.change\.outputs\.publish == 'true' \}\}/);
  // The checks ask what-changed.sh; only the job that tells Neudesk they failed reads the branch's name.
  assert.match(ci, /\n {2}tell-neudesk:/);
  assert.doesNotMatch(ci.replace(/\n {2}tell-neudesk:[\s\S]*?(?=\n {2}\w[\w-]*:|$)/, ""), /startsWith\(github\.head_ref/);
});

/** The steps of a workflow that may fail without stopping it, each with what lets it. */
const mayFail = ci => Object.fromEntries(ci.split(/\n(?= {6}- )/).filter(s => /^\s*continue-on-error:/m.test(s))
  .map(s => [s.match(/- name: (.*)/)?.[1].replace(/^"|"$/g, "") ?? s.trim().split("\n")[0], s.match(/continue-on-error: (.*)/)[1]]));
const PUBLISH = "${{ steps.change.outputs.publish == 'true' }}";
const NO_CONSENT = "${{ steps.change.outputs.publish == 'true' && steps.change.outputs.consent == 'false' }}";
const MAY_FAIL = {
  "Review build (Neudesk's keys and manifest, framed only by Neudesk)": PUBLISH,
  "Production carries nothing of Neudesk, and differs from the review build only by its keys": PUBLISH,
  "Neudesk's contract (pre-check), and every key pointing at a value": PUBLISH,
  "Browser for the consent scan: ready": NO_CONSENT,
  "The consent scan: Neudesk's rules on the consent file, with what each page loads and stores": NO_CONSENT,
  "The review build is within the hand-over's limits": PUBLISH,
  "Check: known vulnerabilities in shipped dependencies (high and critical)": PUBLISH,
};

test("ci.yml: these checks only report, and only on a publish; every other one always stops the change", () => {
  const ci = readFileSync(new URL("../.github/workflows/ci.yml", import.meta.url), "utf8");
  assert.deepEqual(mayFail(ci), MAY_FAIL);
  // One more check let off, or one let off on every change, is caught.
  assert.notDeepEqual(mayFail(ci.replace("      - name: Types (the Worker)", "$&\n        continue-on-error: true")), MAY_FAIL);
  assert.notDeepEqual(mayFail(ci.replace(PUBLISH, "true")), MAY_FAIL);
});
