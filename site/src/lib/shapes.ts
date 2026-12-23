// The sizes the site shows its pictures in. `sizes` says how wide each is on the page, for a picture that comes in
// several widths (one of a live item, kept in the owner's own storage).
export const SHAPES = {
  small: { width: 480, sizes: "(min-width: 1024px) 17vw, 50vw" },
  card: { width: 800, sizes: "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" },
  wide: { width: 1200, sizes: "(min-width: 1024px) 58vw, 100vw" },
  full: { width: 1600, sizes: "100vw" },
  /** For search engines, which want a JPEG or PNG. */
  jpeg: { width: 1200, format: "jpg", sizes: "100vw" },
  /** Open Graph's. */
  share: { width: 1200, height: 630, fit: "cover", format: "jpg", sizes: "100vw" },
} as const;
export type Shape = keyof typeof SHAPES;
/** A picture as a page shows it. */
export interface Shown { src: string; srcset?: string; sizes?: string; width: number; height: number; type: string }
