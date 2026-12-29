// Every picture in media.dir, at any depth, by its path inside the folder ("projects/sample.png"), so a file
// Neudesk adds resolves without a code change.
import type { ImageMetadata } from "astro";
import { breakpoint } from "./tokens";
import tokens from "../../design/tokens.json";
const files = import.meta.glob<{ default: ImageMetadata }>("../assets/img/**/*.{webp,png,jpg,jpeg,avif}", { eager: true });
const byName = new Map(Object.entries(files).map(([p, m]) => [p.replace("../assets/img/", ""), m.default]));
export const image = (file: string): ImageMetadata => {
  const img = byName.get(file);
  if (!img) throw new Error(`Image not in src/assets/img: ${file}`);
  return img;
};

/** The widths every picture is made at, so each screen fetches one of about its own size; none wider than the file itself.
 *  Each one more is made for every picture on the site, in every build: four, and no more. */
export const WIDTHS = [480, 800, 1200, 1600];
/** How wide a picture is drawn, for the browser to choose by (`sizes`): its share of the page's width, from each
 *  breakpoint where that changes (`{ base: 1, sm: 1 / 2, md: 5 / 12 }`: whole on phones, half from 640, five of twelve
 *  columns from 1024). Past the page's own widest it grows no more. */
export const sizesOf = ({ base = 1, sm = base, md = sm }: { base?: number; sm?: number; md?: number }): string => {
  const vw = (share: number) => `${Math.ceil(share * 100)}vw`;
  const wrap = parseInt(tokens.layout.wrap, 10), inside = wrap - 2 * parseInt(tokens.layout.gutter.md, 10);
  return `(min-width: ${wrap}px) ${Math.ceil(inside * md)}px, (min-width: ${breakpoint.md}px) ${vw(md)}, (min-width: ${breakpoint.sm}px) ${vw(sm)}, ${vw(base)}`;
};
