// A video from media.dir (../../components/ui/Media.astro; guide 11.13). It plays by itself only when its value says so
// and the visitor hasn't asked for less motion, checked at each change (they may switch it while the page is open):
// asked, it stops at its start and shows its poster, and its button reads Play. It pauses in a hidden tab. Its `start`
// and `end` are kept to; a loop goes back to `start`. A `fade` above 0 is a seamless loop: at `fade` seconds before the
// end the twin starts at `start` under it and crossfades in, then the two swap. Its button pauses it for good (WCAG
// 2.2.2), its words crossfading as the marquee's do. A focal point (`data-focus`) is set as object-position here, as the
// site's CSP takes no style attributes.
import { still } from "../motion/still";
/** Seconds the seam starts early by: a video says where it is only every quarter second or so. */
const SLACK = 0.3;

export function films() {
  for (const el of document.querySelectorAll<HTMLElement>("[data-focus]")) {
    const target = el.matches("img, video") ? el : el.querySelector<HTMLElement>("video");
    for (const v of target ? [target, ...el.querySelectorAll<HTMLElement>("[data-film-twin]")] : []) v.style.objectPosition = el.dataset.focus!;
  }
  for (const root of document.querySelectorAll<HTMLElement>("[data-film]")) film(root);
}

function film(root: HTMLElement) {
  const a = root.querySelector<HTMLVideoElement>("[data-film-video]");
  if (!a) return;
  const twin = root.querySelector<HTMLVideoElement>("[data-film-twin]");
  const toggle = root.querySelector<HTMLButtonElement>("[data-film-toggle]");
  const label = toggle?.querySelector<HTMLElement>("[data-film-label]");
  const autoplay = root.hasAttribute("data-autoplay");
  const loop = root.hasAttribute("data-loop");
  const fade = Number(root.dataset.fade ?? 0);
  const start = Number(root.dataset.start ?? 0);
  const end = Number(root.dataset.end ?? 0);
  let front = a, back = twin;
  let held = false; // paused by the visitor's button, for good
  let asked = false; // played by the visitor's button: their own press plays it, with less motion asked for too
  let crossing = false;
  if (twin) twin.style.transitionDuration = `${fade}s`;
  const endOf = (v: HTMLVideoElement) => (end > 0 ? end : v.duration || Infinity);
  const say = (playing: boolean) => {
    if (!toggle || !label) return;
    toggle.setAttribute("aria-pressed", String(!playing));
    label.textContent = (playing ? toggle.dataset.pause : toggle.dataset.play) ?? "";
  };
  const play = () => { if (!held && (asked || !still()) && !document.hidden) void front.play().then(() => say(true), () => say(false)); };
  const stop = () => { front.pause(); back?.pause(); say(false); };
  const inView = () => { const b = root.getBoundingClientRect(); return b.bottom > 0 && b.top < innerHeight; };
  const rest = () => { stop(); front.currentTime = start; };

  front.addEventListener("timeupdate", function onTime(this: HTMLVideoElement) {
    if (this !== front) return;
    const t = this.currentTime, e = endOf(this);
    if (back && loop && !crossing && t >= e - fade - SLACK) {
      // The seam: the twin from the start, under the film, crossfades in; then they swap.
      crossing = true;
      const was = front, next = back;
      next.currentTime = start;
      void next.play().then(() => {
        next.toggleAttribute("data-on", next === twin);
        if (next !== twin) twin!.removeAttribute("data-on");
        setTimeout(() => { was.pause(); front = next; back = was; crossing = false; next.addEventListener("timeupdate", onTime); }, fade * 1000);
      }, () => { crossing = false; });
    } else if (!back && end > 0 && t >= end) {
      // The browser stops a film at the end its address names, so it's started again too.
      if (loop) { this.currentTime = start; if (!held) void this.play().catch(() => say(false)); } else this.pause();
    }
  });
  // The browser's own loop goes back to 0, so a film with a start goes back by itself (Media.astro gives it no `loop`).
  if (loop && !back && !a.loop) a.addEventListener("ended", () => { a.currentTime = start; void a.play().catch(() => say(false)); });
  a.addEventListener("loadedmetadata", () => { if (start > 0 && a.currentTime < start) a.currentTime = start; });

  toggle?.addEventListener("click", () => {
    held = !front.paused;
    asked = !held;
    if (held) stop(); else play();
  });
  document.addEventListener("visibilitychange", () => { if (document.hidden) { front.pause(); back?.pause(); } else if (autoplay && inView()) play(); });
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  motion.addEventListener("change", () => { if (still()) rest(); else if (autoplay && inView()) play(); });
  // A film told once stops on its last picture, and its button plays it again.
  if (!loop) a.addEventListener("ended", () => { held = true; say(false); });
  // It starts as it comes into view, not before anyone sees it, and rests while it's out of view.
  if (!autoplay) return say(false);
  say(false);
  new IntersectionObserver(seen => { if (seen.at(-1)?.isIntersecting) play(); else if (!front.paused) { front.pause(); back?.pause(); } }, { threshold: 0.4 }).observe(root);
}
