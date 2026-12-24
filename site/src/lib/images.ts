// Every picture in media.dir, at any depth, by its path inside the folder ("projects/sample.png"), so a file
// Neudesk adds resolves without a code change.
import type { ImageMetadata } from "astro";
const files = import.meta.glob<{ default: ImageMetadata }>("../assets/img/**/*.{webp,png,jpg,jpeg,avif}", { eager: true });
const byName = new Map(Object.entries(files).map(([p, m]) => [p.replace("../assets/img/", ""), m.default]));
/** Every picture's path. */
export const names = [...byName.keys()];
export const image = (file: string): ImageMetadata => {
  const img = byName.get(file);
  if (!img) throw new Error(`Image not in src/assets/img: ${file}`);
  return img;
};
