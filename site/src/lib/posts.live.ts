// The posts while they're live: read from the site's own database when a page is asked for (@neudesk-app/content), so
// one published in Neudesk shows without a build. It stands in for ./posts.ts (integrations/live.mjs) and answers the same.
import type { D1Database } from "@cloudflare/workers-types";
import { env } from "cloudflare:workers";
import { reader } from "@neudesk-app/content";
import * as S from "./schema";
import { postOf, type PostItem } from "./content";

/** The most one list shows. A journal with more than this wants numbered pages (`page` in the reader's query). */
const LIST = 500;
const db = () => (env as { NEUDESK_DB: D1Database }).NEUDESK_DB;
const live = () => reader(db(), { posts: data => S.livePost.parse(data) });
/** The site's own files, until Neudesk's first items are here: between the deploy that made the posts live and their
 *  arrival nothing goes missing. Never again after: a post taken off the site stays off, its address on record. */
const early = async () => (await db().prepare("SELECT 1 AS here WHERE EXISTS (SELECT 1 FROM nd_items WHERE collection = ?1) OR EXISTS (SELECT 1 FROM nd_moved WHERE collection = ?1)")
  .bind("posts").first()) ? null : import("./posts");

export const all = async (): Promise<PostItem[]> => {
  const { items } = await live().getItems("posts", { limit: LIST });
  return items.length ? items.map(x => postOf(x.data)) : (await (await early())?.all()) ?? [];
};
export const asked = async (q: S.HomePage["journal_query"]): Promise<PostItem[]> => {
  const type = q.filter.type ? { type: q.filter.type } : {};
  const { items } = await live().getItems("posts", { ...type, sort: q.sort, limit: q.count });
  const first = q.featured ? (await live().getItems("posts", { ...type, where: { id: Number(q.featured) }, limit: 1 })).items : [];
  if (!items.length && !first.length) return (await (await early())?.asked(q)) ?? [];
  return [...first, ...items.filter(x => x.id !== first[0]?.id)].slice(0, q.count).map(x => postOf(x.data));
};
export const at = async (slug: string): Promise<{ post: PostItem } | { moved: string } | null> => {
  const item = await live().getItem("posts", slug);
  if (item) return { post: postOf(item.data) };
  const moved = await live().getMoved("posts", slug);
  return moved ? { moved } : (await (await early())?.at(slug)) ?? null;
};
export const slugs = async (): Promise<string[]> => {
  const all = await live().getSlugs("posts");
  if (!all.length) return (await (await early())?.slugs()) ?? [];
  return all.sort((a, b) => b.day.localeCompare(a.day) || a.slug.localeCompare(b.slug)).map(x => x.slug);
};
