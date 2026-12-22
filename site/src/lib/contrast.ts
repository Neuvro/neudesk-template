// WCAG 2.2 contrast ratios between the tokens' colours, for the design system page (docs/kit/04-foundations.md
// section 4: each pair's ratio recorded). A colour with alpha is laid over the colour under it first.
type RGBA = [number, number, number, number];
const parse = (hex: string): RGBA => {
  const h = hex.replace("#", "");
  const n = (i: number) => parseInt(h.slice(i, i + 2), 16);
  return [n(0), n(2), n(4), h.length === 8 ? n(6) / 255 : 1];
};
const over = (top: RGBA, under: RGBA): RGBA => [0, 1, 2].map(i => top[i]! * top[3] + under[i]! * (1 - top[3])).concat(1) as RGBA;
const luminance = ([r, g, b]: RGBA) => {
  const lin = (c: number) => { const s = c / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
};
/** The contrast ratio of `fg` on `bg` (both #RRGGBB or #RRGGBBAA), to two decimals. */
export function contrast(fg: string, bg: string): number {
  const b = parse(bg), f = over(parse(fg), b);
  const [hi, lo] = [luminance(f), luminance(b)].sort((x, y) => y - x) as [number, number];
  return Math.round(((hi + 0.05) / (lo + 0.05)) * 100) / 100;
}
