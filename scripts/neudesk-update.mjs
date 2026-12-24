// Has npm write a package update Neudesk asked for, and hands it over (.github/workflows/neudesk-update.yml).
//   node scripts/neudesk-update.mjs <the folder with package.json>
// ASKED: {id, packages: "name@version name@version", wait: days, now: "names that needn't wait"}. Every name and version
// is checked here and given to npm as an argument of its own, so nothing in it is ever a command or an option. npm runs
// no package's code (--ignore-scripts) and installs nothing (--package-lock-only). Uses no package.
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const fail = why => { console.error(why); process.exit(1); };
const dir = process.argv[2] ?? ".", origin = process.env.NEUDESK_ORIGIN ?? "https://next.neudesk.app";
const { id, packages = "", wait, now = "" } = JSON.parse(process.env.ASKED ?? "{}");
const NAME = "(?:@[a-z0-9~][a-z0-9._~-]*/)?[A-Za-z0-9~][A-Za-z0-9._~-]*";
const asked = String(packages).split(" ").filter(Boolean), soon = String(now).split(" ").filter(Boolean);
if (!/^u_[0-9a-f]{24}$/.test(String(id)) || !asked.length || asked.length > 20) fail("This isn't an update Neudesk asked for.");
if (!asked.every(p => new RegExp(`^${NAME}@\\d+\\.\\d+\\.\\d+[0-9A-Za-z.+-]*$`).test(p)) || !soon.every(n => new RegExp(`^${NAME}$`).test(n))) fail("A name or a version isn't one npm has.");
if (!Number.isInteger(wait) || wait < 0 || wait > 90) fail("The days to wait aren't a number of days.");

console.log(`Asked for: ${asked.join(", ")}`);
const npm = spawnSync("npm", ["install", "--package-lock-only", "--ignore-scripts", "--save-exact", "--no-audit", "--no-fund", `--min-release-age=${wait}`, ...soon.map(n => `--min-release-age-exclude=${n}`), "--", ...asked], { cwd: dir, stdio: "inherit" });
if (npm.status !== 0) fail("npm couldn't write the update. Nothing was changed.");

const { ACTIONS_ID_TOKEN_REQUEST_URL: at, ACTIONS_ID_TOKEN_REQUEST_TOKEN: key } = process.env;
if (!at || !key) fail("GitHub gave this job no identity token (id-token: write).");
const body = JSON.stringify({ id, manifest: readFileSync(join(dir, "package.json"), "utf8"), lock: readFileSync(join(dir, "package-lock.json"), "utf8") });
// npm or GitHub may be slow to answer Neudesk: it says when to come back, and nothing was decided.
for (let turn = 1; ; turn++) {
  const token = await fetch(`${at}&audience=${encodeURIComponent(origin)}`, { headers: { authorization: `Bearer ${key}` } }).then(r => r.json());
  const res = await fetch(`${origin}/api/builds/update`, { method: "POST", headers: { authorization: `Bearer ${token.value}`, "content-type": "application/json" }, body });
  const said = await res.json().catch(() => ({}));
  if (res.ok) { console.log(`Checked by Neudesk: ${said.url}`); break; }
  if ((res.status !== 503 && res.status !== 429) || turn === 5) fail(`Neudesk didn't take it (${res.status} ${said.reason ?? ""}). Your site wasn't changed.`);
  await new Promise(r => setTimeout(r, Math.min(Number(res.headers.get("retry-after")) || 60, 120) * 1000));
}
