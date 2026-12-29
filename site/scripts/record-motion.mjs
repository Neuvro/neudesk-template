// Records motion as numbers (docs/kit/07-motion.md section 9): every animation frame, each matching element's opacity
// and transform, from navigation start. A screenshot never proves motion; this does.
//   node scripts/record-motion.mjs <url> "<selector>" [ms=2500] [--reduce] [--width=1440 --height=900] [--out=file.json]
// Prints, per element, when it first shows and its values at 0, 150, 300, 600, 1000 and 1500 ms, and every console
// error. Fails on a console error, a selector that matches nothing, and an element in the window that doesn't end shown
// and at rest (below the window it waits, clear, until it is scrolled to); with --reduce, on any element, anywhere,
// that isn't shown and still from the first frame. Serve the build first (npx wrangler dev, for the real headers).
import { writeFileSync } from "node:fs";
import { chromium } from "playwright";

const args = process.argv.slice(2);
const flag = (name, d) => (args.find(a => a.startsWith(`--${name}=`)) ?? `=${d}`).split("=")[1];
const [url, selector = "[data-reveal], [data-reveal-list] > *", ms = "2500"] = args.filter(a => !a.startsWith("--"));
if (!url) { console.error('usage: node scripts/record-motion.mjs <url> "<selector>" [ms] [--reduce]'); process.exit(2); }
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const page = await browser.newPage({
  viewport: { width: +flag("width", 1440), height: +flag("height", 900) },
  reducedMotion: args.includes("--reduce") ? "reduce" : "no-preference",
});
const errors = [];
page.on("console", m => { if (m.type() === "error") errors.push(m.text()); });
page.on("pageerror", e => errors.push(String(e)));
await page.addInitScript(([sel, until]) => {
  const t0 = performance.now(), rows = [];
  window.__motion = rows;
  const tick = () => {
    document.querySelectorAll(sel).forEach((el, i) => {
      const cs = getComputedStyle(el);
      rows.push({ t: Math.round(performance.now() - t0), i, opacity: +cs.opacity, transform: cs.transform });
    });
    if (performance.now() - t0 < until) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}, [selector, +ms]);
await page.goto(url);
await page.waitForTimeout(+ms + 200);
const rows = await page.evaluate(() => window.__motion);
// What is well inside the window at the end: the same line the load-ins start at (motion/enter.ts, 92% down).
const inside = await page.evaluate(sel => [...document.querySelectorAll(sel)].map(el => {
  const b = el.getBoundingClientRect();
  return b.width > 0 && b.height > 0 && b.bottom > 0 && b.top < innerHeight * 0.9;
}), selector);
await browser.close();
const out = flag("out", "");
if (out) writeFileSync(out, JSON.stringify(rows));
const reduce = args.includes("--reduce"), faults = [];
const atRest = r => r.opacity === 1 && (r.transform === "none" || /^matrix\(1, 0, 0, 1, 0, 0\)$/.test(r.transform));
const by = {};
for (const r of rows) (by[r.i] ??= []).push(r);
for (const [i, rs] of Object.entries(by)) {
  const shown = rs.find(r => r.opacity > 0.01);
  const at = [0, 150, 300, 600, 1000, 1500].map(t => rs.find(r => r.t >= t)).filter(Boolean)
    .map(r => `${r.t}ms o=${r.opacity.toFixed(2)} ${r.transform}`);
  console.log(`#${i} shows at ${shown ? shown.t + "ms" : "never"}; ends o=${rs.at(-1).opacity} ${rs.at(-1).transform}\n   ${at.join(" | ")}`);
  if (reduce) { const off = rs.find(r => r.opacity < 1 || r.transform !== rs[0].transform); if (off) faults.push(`#${i} isn't at rest under reduced motion (${off.t}ms o=${off.opacity} ${off.transform})`); }
  else if (inside[i] && !atRest(rs.at(-1))) faults.push(`#${i} is in the window and ends o=${rs.at(-1).opacity} ${rs.at(-1).transform}`);
}
if (!rows.length) faults.push(`nothing on the page matches ${selector}`);
if (faults.length) console.log(`faults:\n${faults.join("\n")}`);
console.log(`console errors: ${errors.length ? "\n" + errors.join("\n") : "none"}`);
if (errors.length || faults.length) process.exit(1);
