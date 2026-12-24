// The pages that show a live item (neudesk.json `live`), by address, in every region: the same ones integrations/live.mjs
// names. The site's Worker (./live.ts) and the review one (./review.ts) both draw these.
import regions from "../src/config/regions.json";

const pages = regions.regions.flatMap(r => [r.prefix, `${r.prefix}journal/`]);
/** The same pages asked for without the closing slash, which Astro sends on to the address with it. Cloudflare does that
 *  for a built page only. */
const unclosed = pages.filter(p => p !== "/").map(p => p.slice(0, -1));
export const paths = ["/sitemap.xml", ...pages, ...unclosed, ...regions.regions.map(r => `${r.prefix}journal/*`)];
