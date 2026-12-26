// The small steps this template's packages could take, and package.json and package-lock.json written with them
// (.github/workflows/weekly-packages.yml).
//   node scripts/weekly-packages.mjs <the folder with package.json> [the file to write the list to]
// A small step keeps the first number (or the first two of a version under 1), is no trial version, isn't withdrawn, and
// came out at least 7 days ago: long enough for a bad release to be noticed. Everything is fixed to one exact version,
// as it was. npm runs no package's code here and installs nothing. Uses no package.
import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

export const DAYS = 7;
const parts = v => /^(\d+)\.(\d+)\.(\d+)$/.exec(v)?.slice(1).map(Number) ?? null;
const later = (a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2];

/** The newest small step from `now`, or null. `doc`: what npm's registry says of the package. */
export function stepFrom(now, doc, today = Date.now()) {
  const at = parts(now);
  if (!at) return null;
  const same = v => v[0] === at[0] && (at[0] > 0 || v[1] === at[1]);
  const old = v => { const out = Date.parse(doc.time?.[v] ?? ""); return out > 0 && today - out >= DAYS * 86_400_000; };
  const next = Object.keys(doc.versions ?? {}).filter(v => { const p = parts(v); return p && same(p) && later(p, at) > 0 && !doc.versions[v].deprecated && old(v); })
    .sort((a, b) => later(parts(b), parts(a)))[0];
  return next ?? null;
}

async function main(dir = ".", list) {
  const asked = JSON.parse(readFileSync(join(dir, "package.json"), "utf8"));
  const steps = [];
  for (const [name, now] of Object.entries({ ...asked.dependencies, ...asked.devDependencies })) {
    const res = await fetch(`https://registry.npmjs.org/${name.replace("/", "%2f")}`);
    if (!res.ok) throw new Error(`npm didn't answer for ${name} (${res.status}). Nothing was changed.`);
    const next = stepFrom(now, await res.json());
    if (next) steps.push({ name, now, next });
  }
  if (list) writeFileSync(list, steps.map(s => `- \`${s.name}\` ${s.now} to ${s.next}\n`).join(""));
  if (!steps.length) { console.log("No small step has been out for a week."); return; }
  console.log(steps.map(s => `${s.name} ${s.now} to ${s.next}`).join("\n"));
  const npm = spawnSync("npm", ["install", "--package-lock-only", "--ignore-scripts", "--save-exact", "--no-audit", "--no-fund", `--min-release-age=${DAYS}`, "--", ...steps.map(s => `${s.name}@${s.next}`)], { cwd: dir, stdio: "inherit" });
  if (npm.status !== 0) throw new Error("npm couldn't write these versions together.");
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) await main(process.argv[2], process.argv[3]).catch(e => { console.error(e.message); process.exit(1); });
