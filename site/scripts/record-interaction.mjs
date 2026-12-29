// Records a change of state as numbers (docs/kit/07-motion.md section 9): every animation frame, each sampled part's
// opacity, transform and height, while the steps of a preset run (clicks, keys, the pointer), interrupted runs
// included. A screenshot never proves motion; this does.
//   node scripts/record-interaction.mjs <base url> <part> [--reduce] [--width=1440 --height=900] [--out=dir]
// Parts: marquee, tabs, carousel, accordion, banner (the sections' and the banner's), and the building blocks on the
// design system page: dialog, popover, block-tabs, block-accordion, block-carousel; and the motion presets there:
// motion-enter (fade, rise, scale, replayed), motion-hover (lift, glow, by pointer and by keyboard), motion-reveal
// (scrolled into view from below).
// Prints each step with its time and, per part, its values at each step and 100, 300 and 600 ms after it; writes the
// rows and the steps as JSON to --out. Fails on any console error, a step that couldn't be done, a sampled part that
// isn't on the page and, with --reduce, a part that moves over several frames instead of changing at once. Serve the
// build first (npx wrangler dev).
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "playwright";

const args = process.argv.slice(2);
const flag = (name, d) => (args.find(a => a.startsWith(`--${name}=`)) ?? `=${d}`).split("=").slice(1).join("=");
const [base, part] = args.filter(a => !a.startsWith("--"));
const reduce = args.includes("--reduce");

// Each preset: the page, the part's root (scrolled to the middle of the window), the elements sampled, and the steps:
// what happens, how, how long to record after it, and STILL on a step whose control isn't shown under reduced motion.
const STILL = "no control under reduced motion";
const PRESETS = {
  marquee: {
    path: "/", root: "[data-marquee]",
    sample: [["track", "[data-marquee-track]"], ["button words", "[data-marquee-label]"]],
    steps: [
      ["running, on screen", null, 1500],
      ["pointer over it: eases to a stop", p => p.hover("[data-marquee-window]"), 1200],
      ["pointer away: eases back", p => p.mouse.move(5, 5), 1200],
      ["Pause pressed: stops, the words crossfade", p => p.click("[data-marquee-toggle]"), 1200, STILL],
      ["Play pressed: runs again", p => p.click("[data-marquee-toggle]"), 1200, STILL],
    ],
  },
  tabs: {
    path: "/landing/", root: "[data-tabs]",
    sample: [["highlight", "[data-tab-indicator]"], ["panels' box", "[data-tab-panels]"], ["panel 1", "#features-panel-0"], ["panel 2", "#features-panel-1"], ["panel 3", "#features-panel-2"]],
    steps: [
      ["at rest", null, 300],
      ["tab 2 clicked", p => p.click("#features-tab-1"), 200],
      ["tab 3 clicked mid-way (interrupted)", p => p.click("#features-tab-2"), 900],
      ["Arrow Left: tab 2", p => p.keyboard.press("ArrowLeft"), 900],
      ["Home: tab 1", p => p.keyboard.press("Home"), 900],
    ],
  },
  carousel: {
    path: "/", root: "[data-carousel]",
    sample: [["track", "[data-carousel-track]"], ["position words", "[data-carousel-status]"]],
    steps: [
      ["at rest", null, 300],
      ["Next", p => p.click("[data-carousel-next]"), 200],
      ["Next again mid-way (interrupted)", p => p.click("[data-carousel-next]"), 900],
      ["Arrow Left (focus inside)", p => p.keyboard.press("ArrowLeft"), 900],
      ["Previous twice: past the first, to the last", async p => { await p.click("[data-carousel-prev]"); await p.click("[data-carousel-prev]"); }, 900],
    ],
  },
  banner: {
    path: "/contact/", root: "[data-consent]",
    sample: [["banner", ".consent-panel"], ["settings", "[data-consent-settings]"], ["preferences switch", "[data-category=preferences]", "::before"]],
    steps: [
      ["first visit: the banner rises in", null, 900],
      ["Choose: the settings fold open, Save crossfades in", p => p.click('[data-consent-action="choose"]'), 900],
      ["Preferences switched on", p => p.click("[data-category=preferences]"), 600],
      ["Save: the banner drops away", p => p.click('[data-consent-action="save"]'), 700],
      ["Cookie settings in the footer: it rises in again, as chosen", p => p.click("[data-consent-open]"), 900],
    ],
    // A site with nothing to ask about shows no banner by itself: the footer's link opens it, its settings unfolded.
    shown: ".consent-panel",
    unasked: [
      ["first visit: nothing to ask, no banner", null, 900],
      ["Cookie settings in the footer: the banner rises in", p => p.click("[data-consent-open]"), 900],
      ["Preferences switched on", p => p.click("[data-category=preferences]"), 600],
      ["Save: the banner drops away", p => p.click('[data-consent-action="save"]'), 700],
      ["Cookie settings again: it rises in, as chosen", p => p.click("[data-consent-open]"), 900],
    ],
  },
  accordion: {
    path: "/", root: "[data-accordion]",
    sample: [["answer 1", "#faq-answer-0"], ["answer 1 words", "#faq-answer-0 > *"], ["mark 1", "#faq-question-0 .fold-mark", "::after"], ["answer 2", "#faq-answer-1"]],
    steps: [
      ["at rest", null, 300],
      ["question 1 opened", p => p.click("#faq-question-0"), 250],
      ["question 1 closed mid-way (interrupted)", p => p.click("#faq-question-0"), 900],
      ["question 1 opened again", p => p.click("#faq-question-0"), 900],
      ["Arrow Down, Enter: question 2 opened", async p => { await p.keyboard.press("ArrowDown"); await p.keyboard.press("Enter"); }, 900],
    ],
  },
  // The building blocks (src/components/ui), on the design system page.
  dialog: {
    path: "/system/", root: "[data-block=dialog]",
    sample: [["dialog", "[data-block=dialog] dialog"], ["backdrop", "[data-block=dialog] dialog", "::backdrop"]],
    steps: [
      ["at rest", null, 300],
      ["the button pressed: it fades and rises in", p => p.click("[data-block=dialog] [data-dialog-open]"), 700],
      ["Tab, Tab: focus stays inside", async p => { await p.keyboard.press("Tab"); await p.keyboard.press("Tab"); }, 300],
      ["Escape: it fades out, focus back on the button", p => p.keyboard.press("Escape"), 700],
      ["Enter on the button: in again", p => p.keyboard.press("Enter"), 700],
      ["Close pressed: out", p => p.click("[data-block=dialog] dialog button[type=submit]"), 700],
    ],
  },
  popover: {
    path: "/system/", root: "[data-block=popover]",
    sample: [["panel", "[data-block=popover] [popover]"]],
    steps: [
      ["at rest", null, 300],
      ["the button pressed: it fades and drops in", p => p.click("[data-block=popover] [data-popover-open]"), 700],
      ["Escape: it fades out, focus back on the button", p => p.keyboard.press("Escape"), 700],
      ["Enter: in again", p => p.keyboard.press("Enter"), 700],
      ["a click outside: out", p => p.mouse.click(5, 5), 700],
    ],
  },
  "block-tabs": {
    path: "/system/", root: "[data-block=tabs]",
    sample: [["highlight", "[data-block=tabs] [data-tab-indicator]"], ["panels' box", "[data-block=tabs] [data-tab-panels]"], ["panel 1", "[data-block=tabs] [data-kit-panel]:nth-child(1)"], ["panel 2", "[data-block=tabs] [data-kit-panel]:nth-child(2)"]],
    steps: [
      ["at rest", null, 300],
      ["tab 2 clicked", p => p.click("[data-block=tabs] [role=tab] >> nth=1"), 200],
      ["tab 3 clicked mid-way (interrupted)", p => p.click("[data-block=tabs] [role=tab] >> nth=2"), 900],
      ["Arrow Left: tab 2", p => p.keyboard.press("ArrowLeft"), 900],
      ["Home: tab 1", p => p.keyboard.press("Home"), 900],
    ],
  },
  "block-accordion": {
    path: "/system/", root: "[data-block=accordion]",
    sample: [["item 1", "[data-block=accordion] details:nth-child(1) [data-details-body]"], ["item 1 words", "[data-block=accordion] details:nth-child(1) [data-details-body] > *"],
      ["mark 1", "[data-block=accordion] details:nth-child(1) .kit-mark", "::after"], ["item 2", "[data-block=accordion] details:nth-child(2) [data-details-body]"]],
    steps: [
      ["at rest", null, 300],
      ["item 1 opened", p => p.click("[data-block=accordion] summary >> nth=0"), 250],
      ["item 1 closed mid-way (interrupted)", p => p.click("[data-block=accordion] summary >> nth=0"), 900],
      ["item 1 opened again", p => p.click("[data-block=accordion] summary >> nth=0"), 900],
      ["Arrow Down, Enter: item 2 opened, item 1 eases shut (one at a time)", async p => { await p.keyboard.press("ArrowDown"); await p.keyboard.press("Enter"); }, 900],
    ],
  },
  "block-carousel": {
    path: "/system/", root: "[data-block=carousel]",
    sample: [["track", "[data-block=carousel] [data-carousel-track]"], ["position words", "[data-block=carousel] [data-carousel-status]"], ["Pause words", "[data-block=carousel] [data-carousel-label]"]],
    steps: [
      ["at rest, pointer away: plays by itself", p => p.mouse.move(5, 5), 7000],
      ["Pause pressed: stops, the words crossfade", p => p.click("[data-block=carousel] [data-carousel-toggle]"), 900],
      ["Next", p => p.click("[data-block=carousel] [data-carousel-next]"), 200],
      ["Next again mid-way (interrupted)", p => p.click("[data-block=carousel] [data-carousel-next]"), 900],
      ["Previous twice: past the first, to the last", async p => { await p.click("[data-block=carousel] [data-carousel-prev]"); await p.click("[data-block=carousel] [data-carousel-prev]"); }, 900],
    ],
  },
  // The motion presets (src/styles/motion.css), on the design system page.
  "motion-enter": {
    path: "/system/", root: "[data-block=motion-presets]",
    sample: [["fade", "[data-motion=fade]"], ["rise", "[data-motion=rise]"], ["scale", "[data-motion=scale]"]],
    steps: [
      ["at rest (the load's run long over)", null, 300],
      ["Replay fade", p => p.click("li:has([data-motion=fade]) [data-motion-replay]"), 1200, STILL],
      ["Replay rise", p => p.click("li:has([data-motion=rise]) [data-motion-replay]"), 400, STILL],
      ["Replay rise again mid-way (interrupted: from the start)", p => p.click("li:has([data-motion=rise]) [data-motion-replay]"), 1400, STILL],
      ["Replay scale", p => p.click("li:has([data-motion=scale]) [data-motion-replay]"), 900, STILL],
    ],
  },
  "motion-hover": {
    path: "/system/", root: "[data-block=motion-presets]",
    sample: [["lift", "[data-motion=lift]"], ["glow", "[data-motion=glow]"]],
    steps: [
      ["at rest", p => p.mouse.move(5, 5), 300],
      ["pointer over lift", p => p.hover("[data-motion=lift]"), 500],
      ["pointer over glow (lift eases back)", p => p.hover("[data-motion=glow]"), 600],
      ["pointer away", p => p.mouse.move(5, 5), 600],
      ["Tab onto lift", async p => { await p.focus("[data-motion=lift]"); await p.keyboard.press("Shift+Tab"); await p.keyboard.press("Tab"); }, 500],
      ["Tab onto glow", p => p.keyboard.press("Tab"), 600],
      ["focus away", p => p.evaluate(() => document.activeElement?.blur()), 600],
    ],
  },
  "motion-reveal": {
    path: "/system/", root: "[data-block=motion-presets]",
    sample: [["reveal", "[data-motion=reveal]"]],
    steps: [
      ["below the window", p => p.evaluate(() => { const el = document.querySelector("[data-motion=reveal]"); scrollBy({ top: el.getBoundingClientRect().top - innerHeight - 40, behavior: "instant" }); }), 400],
      ["scrolled a third of its height in", p => p.evaluate(() => scrollBy({ top: document.querySelector("[data-motion=reveal]").offsetHeight / 3, behavior: "instant" })), 400],
      ["two thirds in", p => p.evaluate(() => scrollBy({ top: document.querySelector("[data-motion=reveal]").offsetHeight / 3, behavior: "instant" })), 400],
      ["all in: at rest", p => p.evaluate(() => scrollBy({ top: document.querySelector("[data-motion=reveal]").offsetHeight / 3 + 80, behavior: "instant" })), 400],
      ["scrolled back up past it: it runs back", p => p.evaluate(() => scrollBy({ top: -document.querySelector("[data-motion=reveal]").offsetHeight, behavior: "instant" })), 400],
    ],
  },
};
const preset = PRESETS[part];
if (!base || !preset) { console.error(`usage: node scripts/record-interaction.mjs <base url> <${Object.keys(PRESETS).join("|")}> [--reduce]`); process.exit(2); }

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const page = await browser.newPage({
  viewport: { width: +flag("width", 1440), height: +flag("height", 900) },
  reducedMotion: reduce ? "reduce" : "no-preference",
});
const errors = [];
page.on("console", m => { if (m.type() === "error") errors.push(m.text()); });
page.on("pageerror", e => errors.push(String(e)));
// A visitor who has already chosen (Reject, now): the cookie banner stays closed, except for its own recording.
const CONSENT = JSON.parse(readFileSync("src/content/consent.json", "utf8"));
// A choice already made (Reject) as the consent runtime keeps it (format 2: `nd-consent`, the file's first service's
// record), under the rule for everywhere, every category answered, so no rule asks again.
const CHOICE = [CONSENT.services[0].cookies[0].name, {
  version: CONSENT.version, rule: CONSENT.rules.at(-1).id, gpc: false, method: "reject",
  choices: Object.fromEntries(CONSENT.categories.map(c => [c.id, c.required === true])),
  fixed: CONSENT.categories.filter(c => c.required).map(c => c.id),
}];
if (part !== "banner") await page.addInitScript(([key, choice]) => {
  try { localStorage.setItem(key, JSON.stringify({ id: crypto.randomUUID(), at: new Date().toISOString(), ...choice })); } catch { /* storage off */ }
}, CHOICE);
await page.goto(base + preset.path, { waitUntil: "load" });
if (part !== "banner") {
  await page.locator(preset.root).evaluate(el => el.scrollIntoView({ block: "center" }));
  await page.waitForTimeout(2000); // load-ins settle
}
await page.evaluate(sample => {
  const t0 = performance.now(), rows = [], marks = [];
  window.__rows = rows; window.__marks = marks;
  window.__mark = name => marks.push({ t: Math.round(performance.now() - t0), name });
  const tick = () => {
    for (const [name, sel, pseudo] of sample) {
      const el = document.querySelector(sel);
      if (!el) continue;
      const cs = getComputedStyle(el, pseudo ?? null);
      rows.push({ t: Math.round(performance.now() - t0), name, opacity: +cs.opacity, transform: cs.transform, translate: cs.translate, scale: cs.scale, shadow: cs.boxShadow,
        height: Math.round(el.getBoundingClientRect().height), hidden: el.hidden === true || el.getAttribute?.("hidden") !== null });
    }
    if (!window.__stop) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}, preset.sample);
page.setDefaultTimeout(2000);
const faults = [];
let steps = preset.steps;
if (preset.unasked) { await page.waitForTimeout(600); if (!await page.locator(preset.shown).isVisible()) steps = preset.unasked; }
for (const [name, act, wait, still] of steps) {
  let done = name;
  if (act) try { await act(page); } catch (e) {
    done = `${name}: not done, its control isn't shown`;
    if (reduce && still) done += " (right under reduced motion)";
    else faults.push(`the step couldn't be done: ${name} (${String(e.message).split("\n")[0]})`);
  }
  await page.evaluate(n => window.__mark(n), done);   // marked once the step has happened
  await page.waitForTimeout(wait);
}
await page.evaluate(() => { window.__stop = true; });
const rows = await page.evaluate(() => window.__rows);
const marks = await page.evaluate(() => window.__marks);
await browser.close();

const out = flag("out", "");
const tag = `${part}-${flag("width", 1440)}${reduce ? "-reduced" : ""}`;
if (out) { mkdirSync(out, { recursive: true }); writeFileSync(join(out, `${tag}.json`), JSON.stringify({ part, reduce, marks, rows })); }
// x and y travel, the horizontal scale (or a turn's cosine), from the transform; the CSS translate property apart.
const short = r => `o=${r.opacity.toFixed(2)} ${r.transform === "none" ? "none" : r.transform.replace(/matrix\(([^)]*)\)/, (_, m) => { const v = m.split(",").map(parseFloat); return `x=${v[4].toFixed(1)} y=${v[5].toFixed(1)} sx=${v[0].toFixed(3)}`; })}${r.translate && r.translate !== "none" ? ` translate=${r.translate}` : ""}${r.scale && r.scale !== "none" ? ` scale=${(+r.scale).toFixed(3)}` : ""}${r.shadow && r.shadow !== "none" ? " shadow" : ""} h=${r.height}${r.hidden ? " hidden" : ""}`;
const lines = [`${tag}: ${rows.length} samples over ${rows.at(-1)?.t ?? 0} ms`];
for (const m of marks) {
  lines.push(`@${m.t}ms ${m.name}`);
  for (const [name] of preset.sample) {
    const at = [0, 100, 300, 600].map(d => rows.find(r => r.name === name && r.t >= m.t + d)).filter(Boolean);
    lines.push(`   ${name}: ${at.map(r => `+${r.t - m.t}ms ${short(r)}`).join(" | ")}`);
  }
}
// Frame-to-frame jumps: the largest change of x, and of y, between two frames, per part, from the transform and the
// CSS translate property together (a swap would show as one big jump).
const at = (r, i) => (r.transform.startsWith("matrix(") ? parseFloat(r.transform.slice(7).split(",")[4 + i]) : 0) + (parseFloat((r.translate ?? "").split(" ")[i] ?? "") || 0);
for (const [name] of preset.sample) {
  const mine = rows.filter(r => r.name === name);
  const jump = i => mine.slice(1).reduce((m, r, j) => Math.max(m, Math.abs(at(r, i) - at(mine[j], i))), 0);
  if (!mine.length) { faults.push(`${name} isn't on the page`); continue; }
  lines.push(`largest frame-to-frame move of ${name}: x ${jump(0).toFixed(1)} px, y ${jump(1).toFixed(1)} px`);
  // At rest under reduced motion: a change is one frame's, or two, never a run of them.
  if (reduce) {
    let run = 0, longest = 0;
    for (const [j, now] of mine.slice(1).entries()) {
      run = ["opacity", "transform", "translate", "scale"].some(k => now[k] !== mine[j][k]) ? run + 1 : 0;
      longest = Math.max(longest, run);
    }
    if (longest > 2) faults.push(`${name} moves under reduced motion (${longest} frames in a row)`);
  }
}
lines.push(`console errors: ${errors.length ? "\n" + errors.join("\n") : "none"}`);
if (faults.length) lines.push(`faults:\n${faults.join("\n")}`);
console.log(lines.join("\n"));
if (out) writeFileSync(join(out, `${tag}.txt`), lines.join("\n") + "\n");
if (errors.length || faults.length) process.exit(1);
