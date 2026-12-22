// The carousel building block (src/components/ui/Carousel.astro): a row that scrolls in its markup, so it reads whole
// without this. This mounts Neudesk's `carousel` part (@neudesk-app/astro/parts) with the site's motion, and, where
// the carousel plays by itself (`data-autoplay`), moves on one slide every motion.duration.dwell: only on screen, in a
// tab that's shown, with motion on, and not while the pointer is over it or focus is inside it; Pause stops it and
// Play starts it again, the button's words crossfading. While it plays, the position isn't announced (aria-live off).
// Declared as a state in the review build (Carousel.astro), it shows slide n when Neudesk's Editor asks for `s<n>`.
import { carousel, reduced } from "@neudesk-app/astro/parts";
import { nowState, onState } from "@neudesk-app/astro/parts";
import { motion } from "../motion/parts";
import { duration } from "../../lib/tokens";

export function kitCarousels() {
  for (const root of document.querySelectorAll<HTMLElement>("[data-kit-carousel]")) {
    root.querySelector("[data-carousel-window]")?.removeAttribute("tabindex");
    carousel(root, motion);
    asState(root);
    if (root.dataset.autoplay !== undefined) autoplay(root);
  }
}

/** The slide shown (the one slide not inert), for the review build's state; nothing on an undeclared carousel. */
function asState(root: HTMLElement) {
  if (!root.hasAttribute("data-nd-state")) return;
  const slides = [...root.querySelectorAll<HTMLElement>("[data-slide]")];
  const next = root.querySelector<HTMLElement>("[data-carousel-next]");
  const shown = () => Math.max(0, slides.findIndex(s => !s.inert));
  const say = () => nowState(root, `s${shown() + 1}`);
  // A visitor's own Previous, Next or arrow key: the part has moved by the time these run.
  root.addEventListener("click", say);
  root.addEventListener("keydown", say);
  onState(root, option => {
    const want = Number(option.slice(1)) - 1;
    if (!/^s\d+$/.test(option) || !slides[want] || !next) return false;
    for (let i = 0; i < slides.length && shown() !== want; i++) next.click();
    return shown() === want;
  });
}

function autoplay(root: HTMLElement) {
  const next = root.querySelector<HTMLElement>("[data-carousel-next]");
  const toggle = root.querySelector<HTMLElement>("[data-carousel-toggle]");
  const label = toggle?.querySelector<HTMLElement>("[data-carousel-label]") ?? toggle;
  const status = root.querySelector<HTMLElement>("[data-carousel-status]");
  if (!next || !toggle || !label) return;
  let paused = reduced(), held = false, onScreen = false, timer: ReturnType<typeof setInterval> | null = null;
  const words = () => (paused ? toggle.dataset.play : toggle.dataset.pause) ?? "";
  const settle = () => {
    const run = !paused && !held && onScreen && !document.hidden;
    if (run && !timer) timer = setInterval(() => next.click(), duration.dwell);
    if (!run && timer) { clearInterval(timer); timer = null; }
    status?.setAttribute("aria-live", run ? "off" : "polite");
  };
  label.textContent = words();
  toggle.addEventListener("click", () => {
    paused = !paused;
      if (reduced()) label.textContent = words(); else motion.swap(label, words());
    settle();
  });
  const hold = (on: boolean) => () => { held = on || root.contains(document.activeElement); settle(); };
  root.addEventListener("pointerenter", hold(true));
  root.addEventListener("pointerleave", hold(false));
  root.addEventListener("focusin", hold(true));
  root.addEventListener("focusout", () => requestAnimationFrame(hold(false)));
  document.addEventListener("visibilitychange", settle);
  const mq = matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", () => { if (mq.matches && !paused) toggle.click(); });
  if (typeof IntersectionObserver === "function") {
    new IntersectionObserver(([e]) => { onScreen = !!e?.isIntersecting; settle(); }).observe(root);
  } else { onScreen = true; settle(); }
}
