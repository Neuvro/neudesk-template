// No words in code (AGENTS.md rule 2): fails when a component, layout, page or script writes words a visitor reads or
// hears instead of taking them from src/content/ through a loader. It finds text between tags, word attributes (alt,
// title, placeholder, aria-label and the like) and scripts setting text. Expressions ({...}) are content and pass.
// A real exception goes in ALLOW with its reason. Run: npm run words
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const ROOTS = ["src/components", "src/layouts", "src/pages", "src/scripts"];
/** [file, the exact words, why]: each an approved exception. */
const ALLOW = [];
const ATTRS = /\b(alt|title|placeholder|aria-label|aria-description|aria-roledescription|aria-valuetext|label)="([^"{]*\p{L}[^"{]*)"/gu;
const walk = d => { try { return readdirSync(d).flatMap(f => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; }); } catch { return []; } };
const hits = [];
const allowed = (file, words) => ALLOW.some(([f, w]) => file.endsWith(f) && words.includes(w));

// Remove {...} expressions, braces nested.
const stripExpr = s => { let out = "", depth = 0; for (const c of s) { if (c === "{") depth++; else if (c === "}") depth = Math.max(0, depth - 1); else if (!depth) out += c; } return out; };

for (const file of ROOTS.flatMap(walk)) {
  const src = readFileSync(file, "utf8");
  const report = (text, line) => { const w = text.trim().replace(/\s+/g, " "); if (w && !allowed(file, w)) hits.push(`${file}:${line}: ${w.slice(0, 80)}`); };
  const lineOf = (i, s) => s.slice(0, i).split("\n").length;
  if (file.endsWith(".astro")) {
    let body = src.replace(/^---[\s\S]*?\n---/, m => m.replace(/[^\n]/g, " "));          // frontmatter is code
    body = body.replace(/<(script|style)\b[\s\S]*?<\/\1>/g, m => m.replace(/[^\n]/g, " ")); // scripts checked below
    body = body.replace(/<!--[\s\S]*?-->/g, m => m.replace(/[^\n]/g, " "));
    const plain = stripExpr(body);
    for (const m of plain.matchAll(/>([^<>]*\p{L}[^<>]*)</gu)) report(m[1], lineOf(m.index, plain));
    for (const m of plain.matchAll(ATTRS)) report(`${m[1]}="${m[2]}"`, lineOf(m.index, plain));
  }
  if (/\.(ts|js|mjs|astro)$/.test(file)) {
    for (const m of src.matchAll(/\.(textContent|innerText|innerHTML|ariaLabel)\s*=\s*(["'`])([^"'`]*\p{L}[^"'`]*)\2/gu)) report(m[3], lineOf(m.index, src));
    for (const m of src.matchAll(/setAttribute\(\s*["'](aria-label|title|alt|placeholder)["']\s*,\s*(["'`])([^"'`]*\p{L}[^"'`]*)\2/gu)) report(m[3], lineOf(m.index, src));
  }
}
if (hits.length) { console.error(`Words in code (move each into a content file, docs/kit/03-neudesk.md section 3):\n${hits.join("\n")}`); process.exit(1); }
console.log("words: none in code");
