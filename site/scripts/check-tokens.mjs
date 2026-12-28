// Values only from tokens (AGENTS.md rule 3): fails on a literal colour, an off-scale Tailwind value, or a number with
// a unit outside the token files, and on a name no token has: var(--color-nope), text-nope. Tokens live in design/tokens.json; src/styles/tokens.css and src/lib/tokens.ts are
// generated from it. A real exception goes in ALLOW with its reason. Run: npm run tokens:check
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import "./tokens.mjs"; // the two made files as the design file is now

const ROOTS = ["src"];
const GENERATED = new Set(["src/styles/tokens.css", "src/lib/tokens.ts"]);
/** [file, the exact text, why]: each an approved exception. */
const ALLOW = [
  ["src/styles/global.css", "2px solid", "the focus ring's width: WCAG 2.4.13 asks for a 2px outline"],
  ["src/styles/global.css", "outline-offset: 2px", "the focus ring's offset"],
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
// Names. A variable somebody misspells, or a class of a token that isn't there, makes no error anywhere: the color is
// simply wrong. Every var(--name) without a fallback is one the tokens or the site's own files set, and every color,
// text, radius, shadow, font and ease class names a token.
const design = JSON.parse(readFileSync("design/tokens.json", "utf8"));
const sources = ROOTS.flatMap(walk).filter(f => /\.(astro|css|ts|tsx|js|mjs)$/.test(f)).map(f => [f, readFileSync(f, "utf8")]);
const SET = new Set(sources.flatMap(([, s]) => [...s.matchAll(/(--[a-z][\w-]*)["'`]?\s*[:,\]]/g)].map(m => m[1])));
const colors = [...Object.keys(design.color), "current", "transparent", "inherit"];
const CLASSES = {
  bg: [...colors, "none", "cover", "contain", "center", "top", "bottom", "left", "right", "fixed", "local", "scroll", "repeat", "no-repeat"],
  text: [...colors, ...Object.keys(design.text), "left", "center", "right", "start", "end", "justify", "balance", "pretty", "wrap", "nowrap", "ellipsis", "clip"],
  fill: [...colors, "none"], stroke: [...colors, "none"],
  shadow: [...Object.keys(design.shadow), "none"], font: Object.keys(design.font), ease: [...Object.keys(design.motion.ease), "linear", "initial"],
  rounded: Object.keys(design.radius).flatMap(r => [r, ...["t", "r", "b", "l", "s", "e", "tl", "tr", "bl", "br", "ss", "se", "es", "ee"].map(side => `${side}-${r}`)]),
};
const NAMED = new RegExp(`(?<![\\w-])(${Object.keys(CLASSES).join("|")})-([a-z][\\w-]*)(?![\\w-])`, "g");
for (const [file, s] of sources) {
  if (GENERATED.has(file)) continue;
  const at = i => s.slice(0, i).split("\n").length;
  for (const m of s.matchAll(/var\(\s*(--[\w-]+)\s*\)/g)) if (!SET.has(m[1])) hits.push(`${file}:${at(m.index)}: a variable nothing sets: ${m[1]}`);
  for (const c of s.matchAll(/\bclass(?::list)?=(?:"([^"]*)"|\{((?:[^{}]|\{[^{}]*\})*)\})/g)) {
    const words = c[1] ?? [...c[2].matchAll(/"([^"]*)"|'([^']*)'|`([^`]*)`/g)].map(q => q[1] ?? q[2] ?? q[3]).join(" ");
    for (const m of words.replace(/\$\{[^}]*\}/g, "").matchAll(NAMED)) if (!CLASSES[m[1]].includes(m[2])) hits.push(`${file}:${at(c.index)}: a class of a token that isn't there: ${m[0]}`);
  }
}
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
console.log("tokens: no literal values, every variable and class one the tokens have");
