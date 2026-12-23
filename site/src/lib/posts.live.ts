// The posts while they're live: read from the site's own database when a page is asked for (@neudesk-app/content), so
// one published in Neudesk shows without a build. It stands in for ./posts.ts (integrations/live.mjs) and answers the same.
import type { D1Database } from "@cloudflare/workers-types";
import { env } from "cloudflare:workers";
import { reader } from "@neudesk-app/content";
import * as S from "./schema";
import { postOf, type PostItem } from "./content";

/** The most one list shows. A journal with more than this wants numbered pages (`page` in the reader's query). */
const LIST = 500;
const live = () => reader((env as { NEUDESK_DB: D1Database }).NEUDESK_DB, { posts: data => S.livePost.parse(data) });

export const all = async (): Promise<PostItem[]> => (await live().getItems("posts", { limit: LIST })).items.map(x => postOf(x.data));
export const asked = async (q: S.HomePage["journal_query"]): Promise<PostItem[]> => {
  const type = q.filter.type ? { type: q.filter.type } : {};
  const { items } = await live().getItems("posts", { ...type, sort: q.sort, limit: q.count });
  const first = q.featured ? (await live().getItems("posts", { ...type, where: { id: Number(q.featured) }, limit: 1 })).items : [];
  return [...first, ...items.filter(x => x.id !== first[0]?.id)].slice(0, q.count).map(x => postOf(x.data));
};
export const at = async (slug: string): Promise<{ post: PostItem } | { moved: string } | null> => {
  const item = await live().getItem("posts", slug);
  if (item) return { post: postOf(item.data) };
  const moved = await live().getMoved("posts", slug);
  return moved ? { moved } : null;
};
export const slugs = async (): Promise<string[]> => (await live().getSlugs("posts")).sort((a, b) => b.day.localeCompare(a.day) || a.slug.localeCompare(b.slug)).map(x => x.slug);
