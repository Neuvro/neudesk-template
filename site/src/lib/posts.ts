// The posts, from their files (src/content/posts/, one each), read at build: every page that shows one is built. While
// neudesk.json says the collection is `live`, the build uses ./posts.live.ts in this file's place (integrations/live.mjs),
// which answers the same from the site's own database, so the pages ask here and never know which.
import * as S from "./schema";
import { queryOf, unmarked } from "@neudesk-app/astro/runtime";
import { eachItsOwn, isPublished, newestFirst, postOf, type PostItem } from "./content";

const files = import.meta.glob<unknown>("../content/posts/*.json", { eager: true, import: "default" });
const posts = Object.values(files).map(f => S.postFile.parse(f)).filter(isPublished<S.Post>).sort(newestFirst).map(postOf);
eachItsOwn("posts", posts);

/** Every published post, newest first. */
export const all = async (): Promise<PostItem[]> => posts;
/** Those a query asks for: its order, how many, a type, a post first. */
export const asked = async (q: S.HomePage["journal_query"]): Promise<PostItem[]> =>
  queryOf(posts, q, { id: p => String(p.data.id), date: p => p.data.date, title: p => unmarked(p.data.title), field: (p, name) => (name === "type" ? p.data.type : undefined) });
/** The post at an address, or where the post that had it is now, or neither. */
export const at = async (slug: string): Promise<{ post: PostItem } | { moved: string } | null> => {
  const post = posts.find(p => p.data.slug === slug);
  return post ? { post } : null;
};
/** Every post's address, newest first: the sitemap's and the manifest's. */
export const slugs = async (): Promise<string[]> => posts.map(p => p.data.slug);
