// No words in code (AGENTS.md rule 2): fails when a component, layout, page or script writes words a visitor reads or
// hears instead of taking them from src/content/ through a loader. It finds text between tags, word attributes (alt,
// title, placeholder, aria-label and the like) and scripts setting text. Markup inside an expression counts too: the
// card in {items.map(i => <p>Read more</p>)} and the words in {open ? "Close" : "Menu"} are read by a visitor like any
// other. What the expression only names ({item.title}), compares or passes to a function is code and passes.
// A real exception goes in ALLOW with its reason. Run: npm run words (-- another folder, for the check's own test)
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const ROOTS = ["src/components", "src/layouts", "src/pages", "src/scripts"].map(d => join(process.argv[2] ?? ".", d));
/** [file, the exact words, why]: each an approved exception. */
const ALLOW = [];
const NAMES = "alt|title|placeholder|aria-label|aria-description|aria-roledescription|aria-valuetext|label";
const ATTRS = new RegExp(`(?<![\\w-])(${NAMES})=(?:"([^"]*\\p{L}[^"]*)"|'([^']*\\p{L}[^']*)')`, "gu");
const walk = d => { try { return readdirSync(d).flatMap(f => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; }); } catch { return []; } };
const hits = [];
const allowed = (file, words) => ALLOW.some(([f, w]) => file.endsWith(f) && words.includes(w));
const blank = s => s.replace(/[^\n]/g, " ");

/**
 * The markup of an .astro body with its code blanked out, letter for letter, so lines and places stay true. A string
 * that is the value of a shown expression ({"Menu"}, {open ? "Close" : "Menu"}, {name || "Untitled"}) is kept, as it
 * is what the visitor gets.
 */
function markup(s) {
  let i = 0, out = "";
  const keep = n => { out += s.slice(i, i + n); i += n; };
  const drop = n => { out += blank(s.slice(i, i + n)); i += n; };
  const voids = /^(area|base|br|col|embed|hr|img|input|link|meta|source|track|wbr)$/i;

  /** Up to the end of a quoted string, i on its opening quote. A template's ${...} is part of it. */
  const quoted = () => {
    const q = s[i]; let j = i + 1;
    for (let depth = 0; j < s.length; j++) {
      if (s[j] === "\\") { j++; continue; }
      if (q === "`" && s.startsWith("${", j)) { depth++; j++; continue; }
      if (depth && s[j] === "}") { depth--; continue; }
      if (!depth && s[j] === q) break;
    }
    return j + 1 - i;
  };

  /** An expression, i on its {. `shown`: its value is read by a visitor (between tags, or in a word attribute). */
  const code = shown => {
    drop(1);
    const open = [];   // the brackets inside it: true for one that only groups, false for a call, a list or an object
    let before = "{";  // the last sign that isn't a space: it says if a < opens a tag and if a string is a value
    while (i < s.length) {
      const c = s[i];
      if (c === "}" && !open.length) { drop(1); return; }
      if (s.startsWith("//", i)) { const e = s.indexOf("\n", i); drop((e < 0 ? s.length : e) - i); continue; }
      if (s.startsWith("/*", i)) { const e = s.indexOf("*/", i); drop((e < 0 ? s.length : e + 2) - i); continue; }
      const pattern = c === "/" && /[({=:?&|!>,[]/.test(before) && s.slice(i).match(/^\/(?:\\.|\[(?:\\.|[^\]\n])*\]|[^/\n])+\/[a-z]*/);
      if (pattern) { drop(pattern[0].length); before = "/"; continue; }
      if (c === '"' || c === "'" || c === "`") {
        const n = quoted(), after = s.slice(i + n).match(/^\s*(\S)/)?.[1] ?? "";
        // A value: first, or after ? : && || ??, in no call, list or object, and followed by the end, a : or another ||.
        const value = shown && open.every(Boolean) && /[{(?:&|]/.test(before) && /[}):|?]/.test(after);
        if (value) { out += `>${s.slice(i + 1, i + n - 1).replace(/\$\{[^}]*\}|[<>]/g, blank)}<`; i += n; }
        else drop(n);
        before = c; continue;
      }
      if (c === "<" && (/[({?:&|>,[]/.test(before) || /\breturn\s*$/.test(s.slice(Math.max(0, i - 40), i))) && /^<[A-Za-z>]/.test(s.slice(i, i + 2))) { element(); before = ">"; continue; }
      if (c === "{" || c === "(" || c === "[") open.push(c === "(" && /[{(?:&|]/.test(before));
      if (c === "}" || c === ")" || c === "]") open.pop();
      if (!/\s/.test(c)) before = c;
      drop(1);
    }
  };

  /** One tag, i on its <. True when it leaves an element open. */
  const tag = () => {
    const name = s.slice(i).match(/^<\/?([\w.:-]*)/)[1], closing = s[i + 1] === "/";
    keep(1);
    while (i < s.length && s[i] !== ">") {
      if (s[i] === "{") code(new RegExp(`(?<![\\w-])(${NAMES})=$`).test(s.slice(Math.max(0, i - 24), i)));
      else if (s[i] === "`") drop(quoted());
      else if (s[i] === '"' || s[i] === "'") keep(quoted());
      else keep(1);
    }
    const alone = s[i - 1] === "/";
    keep(1);
    return !closing && !alone && !voids.test(name);
  };

  /** An element inside an expression, from its < to the end of its closing tag. */
  const element = () => {
    let open = 0;
    do {
      if (s[i] === "<") { const closing = s[i + 1] === "/"; if (tag()) open++; else if (closing) open--; }
      else if (s[i] === "{") code(true);
      else keep(1);
    } while (open > 0 && i < s.length);
  };

  while (i < s.length) {
    if (s[i] === "<" && /^<[A-Za-z/>]/.test(s.slice(i, i + 2))) tag();
    else if (s[i] === "{") code(true);
    else keep(1);
  }
  return out;
}

for (const file of ROOTS.flatMap(walk)) {
  const src = readFileSync(file, "utf8");
  const report = (text, line) => { const w = text.trim().replace(/\s+/g, " "); if (w && !allowed(file, w)) hits.push(`${file}:${line}: ${w.slice(0, 80)}`); };
  const lineOf = (i, s) => s.slice(0, i).split("\n").length;
  if (file.endsWith(".astro")) {
    let body = src.replace(/^---[\s\S]*?\n---/, blank);           // frontmatter is code
    body = body.replace(/<(script|style)\b[\s\S]*?<\/\1>/g, blank); // scripts checked below
    body = body.replace(/<!--[\s\S]*?-->/g, blank);
    const plain = markup(body);
    for (const m of plain.matchAll(/>([^<>]*\p{L}[^<>]*)</gu)) report(m[1], lineOf(m.index + 1 + m[1].search(/\S/), plain));
    for (const m of plain.matchAll(ATTRS)) report(`${m[1]}="${m[2] ?? m[3]}"`, lineOf(m.index, plain));
  }
  if (/\.(ts|js|mjs|astro)$/.test(file)) {
    for (const m of src.matchAll(/\.(textContent|innerText|innerHTML|ariaLabel)\s*=\s*(["'`])([^"'`]*\p{L}[^"'`]*)\2/gu)) report(m[3], lineOf(m.index, src));
    for (const m of src.matchAll(/setAttribute\(\s*["'](aria-label|title|alt|placeholder)["']\s*,\s*(["'`])([^"'`]*\p{L}[^"'`]*)\2/gu)) report(m[3], lineOf(m.index, src));
  }
}
if (hits.length) { console.error(`Words in code (move each into a content file, docs/kit/03-neudesk.md section 3):\n${hits.join("\n")}`); process.exit(1); }
console.log("words: none in code");
