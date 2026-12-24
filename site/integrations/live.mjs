// @ts-check
// Live collections (Neudesk's site guide 3.6): what the build does differently while neudesk.json says one is `live`.
// Every page that shows its items is then drawn when somebody visits, from the site's own database, and every other page
// is built as before. With none live this adds nothing, and the site is files alone. The review build is always files too;
// beside it, scripts/build-draft.mjs builds the Worker that draws these pages with drafts in them for Neudesk's editor.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import cloudflare from "@astrojs/cloudflare";

/** Each collection that can be live, and every page that shows one of its items. A page left out would keep showing the
 *  items as they were when it was built. */
const PAGES = {
  posts: ["src/pages/[...region]/journal/index.astro", "src/pages/[...region]/journal/[slug].astro", "src/pages/[...region]/index.astro", "src/pages/sitemap.xml.ts"],
};
/** What stands in for a module on the pages drawn when somebody visits. */
const STAND_INS = { "src/lib/posts.ts": "src/lib/posts.live.ts", "src/lib/pictures.ts": "src/lib/pictures.live.ts", "src/lib/cards.ts": "src/lib/cards.live.ts" };
const root = new URL("..", import.meta.url);
const path = (/** @type {string} */ f) => fileURLToPath(new URL(f, root));

/** The collections neudesk.json has live. `SITE_LIVE` says otherwise for one build: empty builds the site as files, which
 *  the checks compare with the review build; `posts` builds it with the posts live (scripts/check-live.mjs), and beside
 *  NEUDESK_REVIEW it's the review Worker's own build. */
export function liveNow(contract = new URL("../neudesk.json", root), env = process.env) {
  if (env.NEUDESK_REVIEW === "1" && !env.SITE_LIVE) return [];
  const { content } = JSON.parse(readFileSync(contract, "utf8"));
  const names = env.SITE_LIVE !== undefined ? env.SITE_LIVE.split(",").filter(Boolean) : content.collections.filter((/** @type {{ live?: unknown }} */ c) => c.live).map((/** @type {{ name: string }} */ c) => c.name);
  for (const n of names) if (!(n in PAGES)) throw new Error(`neudesk.json: ${n} is live, and integrations/live.mjs doesn't say which pages show it`);
  return /** @type {(keyof typeof PAGES)[]} */ (names);
}

/** The production Worker's config with what live pages need: their own entry, and Cloudflare's cache behind it. */
function workerConfig() {
  const c = JSON.parse(readFileSync(path("wrangler.production.jsonc"), "utf8").replace(/("(?:\\.|[^"\\])*")|\/\/[^\n]*/g, (_, str) => str ?? ""));
  delete c.assets.directory; // the build's own, which the adapter names
  if (process.env.NEUDESK_REVIEW === "1") {
    // The review Worker (worker/review.ts): the items' database and the link's two names, and nothing else of the site's.
    const { NEUDESK_PROJECT, NEUDESK_LINK } = c.vars;
    writeFileSync(path("wrangler.live.json"), JSON.stringify({
      name: `${c.name}-review`, main: "worker/review.ts", compatibility_date: c.compatibility_date, workers_dev: true, preview_urls: false, assets: c.assets,
      vars: { NEUDESK_PROJECT, NEUDESK_LINK }, d1_databases: c.d1_databases.filter((/** @type {{ binding: string }} */ d) => d.binding === "NEUDESK_DB"), observability: c.observability,
    }, null, 2));
    return "wrangler.live.json";
  }
  writeFileSync(path("wrangler.live.json"), JSON.stringify({
    ...c, main: "worker/live.ts", cache: { enabled: true },
    exports: { default: { type: "worker", cache: { enabled: false } }, LivePages: { type: "worker", cache: { enabled: true } } },
  }, null, 2));
  return "wrangler.live.json";
}

/** What goes into the Astro config: nothing unless a collection is live. */
export function live(names = liveNow()) {
  if (!names.length) return { config: {}, integrations: [] };
  const pages = new Set(names.flatMap(n => PAGES[n]));
  for (const p of pages) if (!existsSync(path(p))) throw new Error(`integrations/live.mjs: no page ${p}`);
  /** @type {import("vite").Plugin} */
  const standIns = {
    name: "live-stand-ins", enforce: "pre",
    applyToEnvironment: e => e.name === "ssr",
    async resolveId(id, from, o) {
      const to = await this.resolve(id, from, { ...o, skipSelf: true });
      if (from && Object.values(STAND_INS).some(f => path(f) === from.split("?")[0])) return null; // a stand-in asking for the original
      const at = Object.entries(STAND_INS).find(([f]) => to?.id === path(f));
      return at ? path(at[1]) : null;
    },
  };
  /** @type {import("astro").AstroIntegration} */
  const integration = {
    name: "live-collections",
    hooks: {
      "astro:config:setup": ({ injectRoute, updateConfig }) => {
        injectRoute({ pattern: "/_live/pictures.json", entrypoint: path("src/lib/pictures.json.ts"), prerender: true });
        injectRoute({ pattern: "/_live/cards.json", entrypoint: path("src/lib/cards.json.ts"), prerender: true });
        updateConfig({ vite: { plugins: [standIns] } });
      },
      "astro:route:setup": ({ route }) => { if (pages.has(route.component)) route.prerender = false; },
    },
  };
  return {
    config: { adapter: cloudflare({ configPath: workerConfig(), imageService: { build: "compile", runtime: "passthrough" }, prerenderEnvironment: "node" }), session: /** @type {false} */ (false) },
    integrations: [integration],
  };
}
