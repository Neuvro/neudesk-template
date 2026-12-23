// Values only from tokens (AGENTS.md rule 3): fails on a literal colour, an off-scale Tailwind value, or a number with
// a unit outside the token files. Tokens live in design/tokens.json; src/styles/tokens.css and src/lib/tokens.ts are
// generated from it. A real exception goes in ALLOW with its reason. Run: npm run tokens:check
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const ROOTS = ["src"];
const GENERATED = new Set(["src/styles/tokens.css", "src/lib/tokens.ts"]);
/** [file, the exact text, why]: each an approved exception. */
const ALLOW = [
  ["src/styles/global.css", "2px solid", "the focus ring's width: WCAG 2.4.13 asks for a 2px outline"],
  ["src/styles/global.css", "outline-offset: 2px", "the focus ring's offset"],
  ["src/lib/shapes.ts", "sizes:", "a picture's `sizes` tells the browser how wide it is before any style is read, so it can't name a token"],
];
const RULES = [
  [/#[0-9a-fA-F]{3,8}\b(?![\w-])/g, "a literal colour"],
  [/\b(?:rgba?|hsla?|oklch|oklab|lab|lch|color-mix)\(/g, "a literal colour"],
  [/\b[a-z][a-z0-9-]*-\[[^\]]+\]/g, "an arbitrary Tailwind value"],
  [/(?<![\w.-])-?\d*\.?\d+(?:px|rem|em|vh|vw|svh|dvh|ms|s)\b/g, "a number with a unit"],
  [/\b(?:duration|delay|stagger)\s*:\s*\d/g, "a literal duration in a script"],
];
// Spacing classes take only the scale's steps (design/tokens.json "space"): an off-scale step makes no CSS at all.
const STEPS = new Set(Object.keys(JSON.parse(readFileSync("design/tokens.json", "utf8")).space));
const SPACING = /(?<![\w-])-?(?:p[xytrblse]?|m[xytrblse]?|gap(?:-[xy])?|space-[xy]|inset(?:-[xy])?|top|right|bottom|left|start|end|w|h|size|min-[wh]|max-[wh]|scroll-[mp][xytrblse]?|translate-[xy]|indent|basis)-(\d+(?:\.\d+)?)(?![\w./-])/g;
const walk = d => { try { return readdirSync(d).flatMap(f => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; }); } catch { return []; } };
const hits = [];
for (const file of ROOTS.flatMap(walk)) {
  if (GENERATED.has(file) || !/\.(astro|css|ts|tsx|js|mjs)$/.test(file) || file.startsWith("src/content/")) continue;
  const lines = readFileSync(file, "utf8").split("\n");
  lines.forEach((line, i) => {
    if (/^\s*(\/\/|\*|\/\*)/.test(line)) return; // comments
    for (const m of line.matchAll(SPACING)) if (!STEPS.has(m[1])) hits.push(`${file}:${i + 1}: a spacing step that isn't on the scale: ${m[0]}`);
    for (const [re, what] of RULES) for (const m of line.matchAll(re)) {
      if (ALLOW.some(([f, text]) => file === f && line.includes(text))) continue;
      hits.push(`${file}:${i + 1}: ${what}: ${m[0]}`);
    }
  });
}
if (hits.length) { console.error(`Values that aren't tokens (docs/kit/04-foundations.md):\n${hits.join("\n")}`); process.exit(1); }
console.log("tokens: no literal values");
