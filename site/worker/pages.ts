// The pages that show a live item (neudesk.json `live`), by address, in every region: the same ones integrations/live.mjs
// names. The site's Worker (./live.ts) and the review one (./review.ts) both draw these.
import regions from "../src/config/regions.json";

export const paths = ["/sitemap.xml", ...regions.regions.flatMap(r => [r.prefix, `${r.prefix}journal/*`])];
