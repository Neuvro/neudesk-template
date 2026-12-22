// The cookie banner's component check, after the production build (Neudesk's site guide 16.4 and 16.9): on every page
// that has the banner, Accept, Reject and Choose are the same element with the same classes (the same component at the
// same weight) on its first layer. Neudesk's rules on the consent file, and what each page loads and stores before a
// choice, are `neudesk consent scan` (npm run consent:scan), which replaces format 1's check and inventory.
//   node scripts/check-consent.mjs [production build]
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const [prod = "dist"] = process.argv.slice(2);
const walk = d => readdirSync(d).flatMap(f => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
const problems = [];
let checked = 0;
for (const f of walk(prod).filter(f => f.endsWith(".html"))) {
  const html = readFileSync(f, "utf8");
  const tags = ["accept", "reject", "choose"].map(a => (new RegExp(`<(\\w+)([^>]*data-consent-action="${a}"[^>]*)>`).exec(html)));
  if (tags.every(t => !t)) continue;
  checked++;
  if (tags.some(t => !t)) { problems.push(`${f}: the banner lacks one of Accept, Reject and Choose`); continue; }
  const look = t => `${t[1]} ${(/class="([^"]*)"/.exec(t[2]) ?? [, ""])[1]}`;
  if (new Set(tags.map(look)).size !== 1) problems.push(`${f}: Accept, Reject and Choose differ: ${tags.map(look).join(" | ")}`);
  if (/data-consent-action="(accept|reject|choose)"[^>]*\shidden[\s>=]/.test(html)) problems.push(`${f}: Accept, Reject or Choose is hidden on the first layer`);
}
if (!checked) problems.push(`no page of ${prod} has the banner`);
if (problems.length) { console.error(problems.join("\n")); process.exit(1); }
console.log(`consent: Accept, Reject and Choose alike on ${checked} pages`);
