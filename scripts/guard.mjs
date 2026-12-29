// The deploy guard: the two Worker configs in site/ are production (wrangler.production.jsonc) and staging
// (wrangler.staging.jsonc, named after production with "-staging"); every database is named after its Worker; until
// launch both stay behind Access and unindexed, with the Worker in front of every path and no route on any zone; no
// config names an account (the account comes from the deploy's CLOUDFLARE_ACCOUNT_ID). Run by CI and before every
// deploy; any failure stops it. Launch (docs/kit/08-seo.md section 11) is said once, in launched.json beside this file:
// production must then be open and indexed, and may name its domain, while staging stays as private as before. One slip
// in a Worker's config can't open a site: the file and both of its values have to agree.
//   node scripts/guard.mjs [folder that holds site/ and scripts/launched.json]     this repository when left out
import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const root = process.argv[2] ? pathToFileURL(`${resolve(process.argv[2])}/`) : new URL("../", import.meta.url);
const site = new URL("site/", root);
const { launched } = JSON.parse(readFileSync(new URL("scripts/launched.json", root), "utf8"));
const jsonc = f => JSON.parse(readFileSync(new URL(f, site), "utf8").replace(/("(?:\\.|[^"\\])*")|\/\/[^\n]*/g, (m, str) => str ?? ""));
const problems = [];
if (typeof launched !== "boolean") problems.push(`scripts/launched.json: "launched" is ${JSON.stringify(launched)}; it says true or false`);
/** The numbers the template came with: a rate limit is counted per number for a whole Cloudflare account. */
const TEMPLATE = { name: "nd-template", numbers: ["5101", "5102", "5103"] };
const numbers = new Map();
const configs = readdirSync(site).filter(f => /^wrangler\..*\.jsonc$/.test(f)).sort();
if (configs.join() !== "wrangler.production.jsonc,wrangler.staging.jsonc") problems.push(`site/ holds ${configs.join(", ") || "no Worker config"}; expected wrangler.production.jsonc and wrangler.staging.jsonc`);
const production = configs.includes("wrangler.production.jsonc") ? String(jsonc("wrangler.production.jsonc").name ?? "") : "";
if (!/^[a-z0-9][a-z0-9-]*$/.test(production)) problems.push(`wrangler.production.jsonc: Worker name "${production}" isn't a Worker name`);
for (const f of configs) {
  const c = jsonc(f);
  const name = String(c.name);
  if (f === "wrangler.staging.jsonc" && name !== `${production}-staging`) problems.push(`${f}: Worker name "${name}" isn't "${production}-staging"`);
  for (const d of c.d1_databases ?? []) if (!String(d.database_name).startsWith(`${name}-`)) problems.push(`${f}: database "${d.database_name}" isn't named after its Worker ("${name}-...")`);
  for (const { name: limit, namespace_id: n } of c.ratelimits ?? []) {
    if (numbers.has(n)) problems.push(`${f}: ${limit} counts with ${numbers.get(n)} (namespace_id ${n}); each limit takes a number of its own`);
    numbers.set(n, `${f}'s ${limit}`);
    if (production !== TEMPLATE.name && TEMPLATE.numbers.includes(n)) problems.push(`${f}: ${limit} keeps the template's namespace_id ${n}; two sites on one Cloudflare account would share the count, so pick a number no other site there has`);
  }
  const open = launched === true && f === "wrangler.production.jsonc";
  if (!open && (c.routes || c.route)) problems.push(`${f}: has a route; ${launched === true ? "staging" : "before launch the site"} is only on workers.dev`);
  if (c.account_id) problems.push(`${f}: names an account; the account comes from the deploy`);
  if (open) {
    if (c.vars?.ACCESS_REQUIRED !== "false") problems.push(`${f}: still behind Access; scripts/launched.json says the site is public`);
    if (c.vars?.NOINDEX !== "false") problems.push(`${f}: still hidden from search engines; scripts/launched.json says the site is public`);
  } else {
    const until = f === "wrangler.staging.jsonc" ? "staging is never" : "before launch the site is never";
    if (c.vars?.ACCESS_REQUIRED !== "true") problems.push(`${f}: Access is off; ${until} public`);
    if (c.vars?.NOINDEX !== "true") problems.push(`${f}: indexable; ${until} indexed`);
  }
  if (f === "wrangler.staging.jsonc" && c.vars?.STAGING_GATE !== "password") problems.push(`${f}: no staging password; staging shows drafts`);
  if (c.assets && c.assets.run_worker_first !== true) problems.push(`${f}: static files would be served without the Access check`);
}
if (problems.length) { console.error(`guard refused:\n- ${problems.join("\n- ")}`); process.exit(1); }
console.log(`guard: ${configs.length} config(s), production "${production}", every database named after its Worker, ${launched ? "launched: production is public, staging behind Access" : "behind Access, unindexed"}`);
