// The sitemap, from the route table (src/lib/content.ts): every page in the site's order, without the pages whose
// `seo_noindex` is true (Neudesk's site guide 13.8) and without the 404.
import type { APIRoute } from "astro";
import { routes } from "../lib/content";
import { slugs } from "../lib/posts";

export const GET: APIRoute = async ({ site }) => {
  const urls = routes(await slugs()).filter(r => !r.noindex && !r.off).map(r => `  <url><loc>${new URL(r.path, site).href}</loc></url>`);
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`;
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
};
