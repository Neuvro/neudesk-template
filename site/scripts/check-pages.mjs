// Pages in a real browser (docs/kit/11-quality.md): at each size, no console error (CSP violations included), no
// horizontal scroll, no request to another origin, nothing stored before the visitor chooses (Neudesk's site guide
// 16.5); axe at WCAG 2.2 AA at 1440 x 900, light motion and reduced. Then the cookie banner once: on a site with
// something to ask, Accept keeps the choice (the consent file's record, `nd-consent`) and it holds on the next page; on one
// with nothing to ask (guide 16.4), it never opens by itself. On both the footer opens its settings, axe clean open. What each location rule loads and stores before a choice and after Accept is `neudesk consent scan --run`'s
// (Neudesk's site guide 16.9), on the review build.
//   node scripts/check-pages.mjs <base url> [paths...]     paths default to every page the build made (each index.html in dist/), and a missing page (the 404)
// Serve the production build with its real headers first: npm run build && npx wrangler dev
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { chromium } from "playwright";

const require = createRequire(import.meta.url);
const AXE = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const CONSENT = JSON.parse(readFileSync("src/content/consent.json", "utf8"));
/** The consent runtime's record: the file's first service (`neudesk-consent`) names it. */
const RECORD = CONSENT.services[0].cookies[0];
/** Everything the page has stored: cookies, local and session storage, as kind:name. */
const stored = page => page.evaluate(() => [
  ...document.cookie.split(";").map(c => c.split("=")[0].trim()).filter(Boolean).map(n => `cookie:${n}`),
  ...Object.keys(localStorage).map(n => `localStorage:${n}`),
  ...Object.keys(sessionStorage).map(n => `sessionStorage:${n}`),
]);
const SIZES = [[360, 740], [390, 844], [768, 1024], [1366, 657], [1440, 900], [1920, 1080], [2560, 1300, 1.5]];
const [base, ...given] = process.argv.slice(2);
if (!base) { console.error("usage: node scripts/check-pages.mjs <base url> [paths...]"); process.exit(2); }
const origin = new URL(base).origin;
/** Each page of the build, the ones no sitemap lists too (noindex, internal). A site with live pages has its files in
 *  dist/client, and its sitemap names the pages the Worker draws. */
const everyPage = () => {
  const root = existsSync("dist/client") ? "dist/client" : "dist";
  const built = existsSync(root) ? readdirSync(root, { recursive: true }).map(f => `/${f.replaceAll("\\", "/")}`).filter(f => f.endsWith("/index.html")).map(f => f.slice(0, -"index.html".length)) : [];
  const map = `${root}/sitemap.xml`;
  const listed = existsSync(map) ? [...readFileSync(map, "utf8").matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => new URL(m[1]).pathname) : [];
  return [...new Set([...built, ...listed])].sort();
};
/** Waits until nothing on screen fades any more (no opacity changed for 400 ms), 6 seconds at most. */
const atRest = page => page.evaluate(async () => {
  const shot = () => [...document.querySelectorAll("body *")].map(e => getComputedStyle(e).opacity).join();
  const pause = () => new Promise(done => setTimeout(done, 200));
  let last = shot(), same = 0;
  for (let i = 0; i < 30 && same < 2; i++) { await pause(); const now = shot(); same = now === last ? same + 1 : 0; last = now; }
});
const MISSING = "/a-page-that-does-not-exist/"; // answers the 404 page with status 404
const paths = given.length ? given : [...everyPage(), MISSING];
if (paths.length === 1 && !given.length) { console.error("dist/ holds no page: npm run build first"); process.exit(2); }
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const problems = [];
for (const path of paths) {
  for (const [width, height, scale = 1] of SIZES) {
    for (const reduce of width === 1440 ? [false, true] : [false]) {
      const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: scale, reducedMotion: reduce ? "reduce" : "no-preference" });
      const where = `${path} at ${width}x${height}${reduce ? ", reduced motion" : ""}`;
      page.on("console", m => {
        if (m.type() !== "error" || (path === MISSING && /status of 404/.test(m.text()))) return;
        problems.push(`${where}: console: ${m.text()}`);
      });
      page.on("pageerror", e => problems.push(`${where}: script error: ${e.message}`));
      // Every view here is a first visit, so the banner opens and counts itself shown (POST /api/consent/seen). From one
      // address that is far over the Worker's CONSENT_LIMIT (30 a minute), which then answers 429 as it should; the
      // count is answered here instead, so a page's console shows only the page's own faults. npm test holds the route.
      await page.route("**/api/consent/seen", r => r.fulfill({ status: 204 }));
      page.on("request", r => { if (!r.url().startsWith(origin) && !/^(data|blob):/.test(r.url())) problems.push(`${where}: request to another origin: ${r.url()}`); });
      let res = null;
      try { res = await page.goto(base + path, { waitUntil: "load", timeout: 20000 }); }
      catch (e) { problems.push(`${where}: did not load: ${e.message.split("\n")[0]}`); await page.close(); continue; }
      if (path === MISSING ? res?.status() !== 404 : !res?.ok()) problems.push(`${where}: answered ${res?.status()}`);
      await page.waitForTimeout(1500); // load-ins settle
      const before = await stored(page);
      if (before.length) problems.push(`${where}: stored before any choice: ${before.join(", ")}`);
      const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      if (over > 0) problems.push(`${where}: scrolls sideways by ${over}px`);
      if (width === 1440) {
        await atRest(page); // a word caught half faded in would read as too faint
        await page.evaluate(AXE);
        const audit = await page.evaluate(() => window.axe.run(document, { runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] }));
        for (const v of audit.violations) problems.push(`${where}: axe ${v.id} (${v.impact}): ${v.help}, ${v.nodes.length} element(s): ${v.nodes[0].target.join(" ")}`);
      }
      await page.close();
    }
  }
}
// The cookie banner, once: Accept, then the next page, then the footer's cookie settings. What the banner does is read
// from the page, and whether it should open from the consent file, as its runtime reads it: a service in a category people
// choose about, or one that reads a Google signal such a category grants.
const optional = new Set(CONSENT.categories.filter(c => !c.required).map(c => c.id));
const ASKS = CONSENT.services.some(s => optional.has(s.category) || s.consentMode?.some(m => optional.has(CONSENT.signals?.[m])));
const banner = async () => {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  page.setDefaultTimeout(5000);
  page.on("pageerror", e => problems.push(`banner: script error: ${e.message}`));
  await page.goto(base + "/", { waitUntil: "load" });
  await page.waitForTimeout(1200);
  const shown = await page.isVisible("[data-consent]");
  if (shown !== ASKS) problems.push(ASKS ? "banner: not shown on a first visit" : "banner: shown on a site with nothing to ask");
  if (shown) {
    await page.click('[data-consent-action="accept"]');
    await page.waitForTimeout(800);
    const after = await stored(page);
    if (!after.includes(`${RECORD.kind}:${RECORD.name}`)) problems.push(`banner: Accept kept no choice (${RECORD.name})`);
    if (await page.isVisible("[data-consent]")) problems.push("banner: still shown after Accept");
    // The next page: the menu's first link that isn't Home, so the check holds whatever pages the site has.
    const next = await page.evaluate(() => [...document.querySelectorAll('nav a[href^="/"]')].map(a => a.getAttribute("href")).find(h => h !== "/") ?? "/");
    await page.goto(base + next, { waitUntil: "load" });
    await page.waitForTimeout(1200);
    if (await page.isVisible("[data-consent]")) problems.push("banner: shown again on the next page after a choice");
  }
  await page.click("[data-consent-open]");
  await page.waitForTimeout(900);
  if (!(await page.isVisible("[data-consent-settings]"))) problems.push("banner: the footer's cookie settings didn't open its settings");
  await page.evaluate(AXE);
  const audit = await page.evaluate(() => window.axe.run(document, { runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] }));
  for (const v of audit.violations) problems.push(`banner open: axe ${v.id} (${v.impact}): ${v.help}: ${v.nodes[0].target.join(" ")}`);
  await page.close();
};
// A step the page doesn't allow is one more problem, so what the pages showed is still printed.
await banner().catch(e => problems.push(`banner: ${e.message.split("\n")[0]}`));
await browser.close();
if (problems.length) { console.error(problems.join("\n")); process.exit(1); }
console.log(`pages: ${paths.length} pages at ${SIZES.length} sizes, no errors, no sideways scroll, no other origins, nothing stored before a choice, axe clean; ${ASKS ? "the banner's Accept, next page and reopen" : "no banner, with nothing to ask, and the footer's settings"} as designed`);
