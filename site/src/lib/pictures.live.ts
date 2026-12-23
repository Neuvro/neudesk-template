// Pictures on a page drawn when somebody visits: one of a live item from the owner's own storage (@neudesk-app/media),
// or one of media.dir, in a size the build made (./pictures.json.ts).
import { env } from "cloudflare:workers";
import { picture } from "@neudesk-app/media";
import { SHAPES, type Shape, type Shown } from "./shapes";

export const LIST = "/_live/pictures.json";
type Made = Record<string, Partial<Record<Shape, Shown>>>;
/** Read once: a new build is a new Worker. A read that failed is asked again by the next page. */
let list: Promise<Made> | null = null;
const made = () => (list ??= (env as { ASSETS: { fetch(url: string): Promise<Response> } }).ASSETS.fetch(`https://site${LIST}`)
  .then(r => { if (!r.ok) throw new Error(`${LIST}: ${r.status}`); return r.json() as Promise<Made>; })
  .catch((e: unknown) => { list = null; throw e; }));

export const pictureOf = async (file: string, shape: Shape): Promise<Shown> => {
  const stored = picture(file, { alt: "", sizes: SHAPES[shape].sizes });
  if (stored) return { src: stored.src, srcset: stored.srcset, sizes: stored.sizes, width: stored.width, height: stored.height, type: "image/webp" };
  const one = (await made())[file]?.[shape];
  if (!one) throw new Error(`Image not in src/assets/img: ${file}`);
  return one;
};
