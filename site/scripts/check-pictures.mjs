// Pictures in the production build (docs/kit/08-seo.md section 7): each one the build made comes in several widths with
// `sizes`, so a phone never fetches a desktop's, the first screen's is fetched first, and none is written into a page or
// a style as data (nor is a font): the security headers refuse it, and every page would carry it again.
//   node scripts/check-pictures.mjs [production build]      part of npm run check:seo
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const [prod = "dist"] = process.argv.slice(2);
const files = readdirSync(prod, { recursive: true }).map(f => join(prod, f));
const problems = [];
let count = 0;
for (const f of files.filter(f => /\.(html|css)$/.test(f))) {
  const text = readFileSync(f, "utf8");
  const inside = /(?:\b(?:src|href|srcset|poster)=["']?|url\(\s*["']?)data:(?:image|font|application\/(?:x-)?font)[^,"')]{0,40}/i.exec(text);
  if (inside) problems.push(`${f}: a picture or a font written into it: ${inside[0]}`);
  if (!f.endsWith(".html")) continue;
  const pictures = [...text.matchAll(/<img\b[^>]*>/g)].map(m => m[0]).filter(t => /\ssrc="[^"]*\/_astro\//.test(t));
  count += pictures.length;
  for (const t of pictures) {
    const name = /\ssrc="([^"]*)"/.exec(t)[1];
    if (!/\ssrcset="[^"]+\s\d+w/.test(t)) problems.push(`${f}: ${name} comes in one width only (widths)`);
    if (!/\ssizes="[^"]+"/.test(t)) problems.push(`${f}: ${name} doesn't say how wide it's drawn (sizes)`);
  }
  const first = pictures.find(t => /\sloading="eager"/.test(t));
  if (first && !/\sfetchpriority="high"/.test(first)) problems.push(`${f}: the first screen's picture isn't fetched first (fetchpriority)`);
}
if (problems.length) { console.error(`Pictures (docs/kit/08-seo.md section 7):\n${problems.join("\n")}`); process.exit(1); }
console.log(`pictures: ${count} in ${prod}, each in several widths, none written into a page`);
