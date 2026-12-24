// Pictures on a page drawn when somebody visits: one of a live item from the owner's own storage (@neudesk-app/media),
// or one of media.dir, in a size the build made (./pictures.json.ts).
import { picture } from "@neudesk-app/media";
import { listOf } from "./listed.live";
import { SHAPES, type Shape, type Shown } from "./shapes";

const made = listOf<Record<string, Partial<Record<Shape, Shown>>>>("/_live/pictures.json");

export const pictureOf = async (file: string, shape: Shape): Promise<Shown | null> => {
  const stored = picture(file, { alt: "", sizes: SHAPES[shape].sizes });
  if (stored) return { src: stored.src, srcset: stored.srcset, sizes: stored.sizes, width: stored.width, height: stored.height, type: "image/webp" };
  const one = (await made())[file]?.[shape];
  // One picture the build didn't have never takes the page down: it's left out, and the log says which.
  if (!one) console.warn(JSON.stringify({ live: "no picture", file, shape }));
  return one ?? null;
};
