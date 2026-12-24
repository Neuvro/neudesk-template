// The share pictures of the pages drawn when somebody visits, and what each was drawn from (./cards.live.ts). Asking for a
// card here is also what has the build draw it. Built only while a collection is live (integrations/live.mjs).
import type { APIRoute } from "astro";
import { cardAsk, cardOf } from "./cards";
import { itemMeta, metaOf, pagesIn, regionsOf, REGIONS } from "./content";
import { all } from "./posts";

export const prerender = true;
export const GET: APIRoute = async () => {
  const posts = await all();
  const asks = REGIONS.flatMap(r => {
    const { home, journal } = pagesIn(r);
    return [cardAsk(metaOf(home), "/", r), ...(regionsOf("journal").includes(r) ? [cardAsk(metaOf(journal), "/journal/", r)] : []),
      ...posts.map(p => cardAsk(itemMeta(p, p.data.cover, "posts"), p.path, r))];
  });
  const rows = await Promise.all(asks.map(async ask => [`${ask.region} ${ask.path}`, { ask: JSON.stringify(ask), card: await cardOf(ask) }] as const));
  return new Response(JSON.stringify(Object.fromEntries(rows.filter(([, x]) => x.card))), { headers: { "Content-Type": "application/json" } });
};
