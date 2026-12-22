// Every video in media.dir (MP4, WebM), at any depth, by its path inside the folder ("films/sample.mp4"), as the URL the
// build gives it, so a video Neudesk adds resolves without a code change (guide 11.13). Never inlined: a video is far
// over Vite's inline limit, and the site's CSP takes media only from itself.
const files = import.meta.glob<string>("../assets/img/**/*.{mp4,webm}", { eager: true, query: "?url", import: "default" });
const byName = new Map(Object.entries(files).map(([p, url]) => [p.replace("../assets/img/", ""), url]));
export const isVideo = (file: string) => /\.(mp4|webm)$/.test(file);
export const video = (file: string): string => {
  const url = byName.get(file);
  if (!url) throw new Error(`Video not in src/assets/img: ${file}`);
  return url;
};
