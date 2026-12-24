// What the build leaves for the pages drawn when somebody visits: a file of the site's own, read once, because a new build
// is a new Worker. A read that failed is asked again by the next page.
import { env } from "cloudflare:workers";

export const listOf = <T>(path: string): (() => Promise<T>) => {
  let list: Promise<T> | null = null;
  return () => (list ??= (env as { ASSETS: { fetch(url: string): Promise<Response> } }).ASSETS.fetch(`https://site${path}`)
    .then(r => { if (!r.ok) throw new Error(`${path}: ${r.status}`); return r.json() as Promise<T>; })
    .catch((e: unknown) => { list = null; throw e; }));
};
