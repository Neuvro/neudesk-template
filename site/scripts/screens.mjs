// Screenshots of every section, at the sizes Novensum reviews at (Neudesk's CLAUDE.md, "The bar for anything a person
// sees": 2560 x 1300 at 1.5x, 1920 x 1080, 1440 x 900, 1366 x 657), after every load-in has played: each page is
// scrolled through first, then each [data-section] is taken on its own, then the whole page, then the cookie banner.
//   node scripts/screens.mjs <base url> <out dir> [paths...]      paths default to every page the sitemap lists
// Serve the build first (npx wrangler dev). Files: <out>/<width>x<height>/<page>--<section>-<variant>.png
import { mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "playwright";

const SIZES = [[2560, 1300, 1.5], [1920, 1080, 1], [1440, 900, 1], [1366, 657, 1]];
const [base, out, ...given] = process.argv.slice(2);
if (!base || !out) { console.error("usage: node scripts/screens.mjs <base url> <out dir> [paths...]"); process.exit(2); }
const paths = given.length ? given : [...(await (await fetch(`${base}/sitemap.xml`)).text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => new URL(m[1]).pathname);
const CONSENT = JSON.parse(readFileSync("src/content/consent.json", "utf8"));
// A choice already made (Reject) as the consent runtime keeps it (format 2: `nd-consent`, the file's first service's
// record), under the rule for everywhere, every category answered, so no rule asks again.
const CHOICE = [CONSENT.services[0].cookies[0].name, {
  version: CONSENT.version, rule: CONSENT.rules.at(-1).id, gpc: false, method: "reject",
  choices: Object.fromEntries(CONSENT.categories.map(c => [c.id, c.required === true])),
  fixed: CONSENT.categories.filter(c => c.required).map(c => c.id),
}];
const name = p => p.replace(/^\/|\/$/g, "").replace(/\//g, "-") || "home";
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const made = [];
for (const [width, height, scale] of SIZES) {
  const dir = join(out, `${width}x${height}`);
  mkdirSync(dir, { recursive: true });
  for (const path of paths) {
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: scale });
    // A visitor who has chosen: the banner stays closed for the sections (it has its own picture below).
    await page.addInitScript(([key, choice]) => {
      try { localStorage.setItem(key, JSON.stringify({ id: crypto.randomUUID(), at: new Date().toISOString(), ...choice })); } catch { /* off */ }
    }, CHOICE);
    await page.goto(base + path, { waitUntil: "load" });
    await page.waitForTimeout(1500);
    // Scroll through, so every load-in plays (each plays once) and every lazy picture loads.
    const total = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < total; y += Math.round(height * 0.6)) { await page.evaluate(top => window.scrollTo(0, top), y); await page.waitForTimeout(250); }
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await page.waitForTimeout(1500);
    const sections = await page.$$("[data-section]");
    for (const s of sections) {
      const id = `${await s.getAttribute("data-section")}-${await s.getAttribute("data-variant") ?? "section"}`;
      await s.scrollIntoViewIfNeeded();
      await page.waitForTimeout(400);
      const f = join(dir, `${name(path)}--${id}.png`);
      await s.screenshot({ path: f, animations: "allow" });
      made.push(f);
    }
    const whole = join(dir, `${name(path)}--page.png`);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(600);
    await page.screenshot({ path: whole, fullPage: true });
    made.push(whole);
    await page.close();
  }
  // The cookie banner on a first visit (a site with nothing to ask shows none), and with its settings open.
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: scale });
  await page.goto(base + "/", { waitUntil: "load" });
  await page.waitForTimeout(1500);
  made.push(join(dir, "banner--first-visit.png"));
  await page.screenshot({ path: made.at(-1) });
  await page.click(await page.isVisible('[data-consent-action="choose"]') ? '[data-consent-action="choose"]' : "[data-consent-open]");
  await page.mouse.move(0, 0);
  await page.waitForTimeout(1000);
  made.push(join(dir, "banner--settings.png"));
  await page.screenshot({ path: made.at(-1) });
  await page.close();
}
await browser.close();
console.log(`screens: ${made.length} pictures in ${out}`);
