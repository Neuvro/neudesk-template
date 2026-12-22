// Smooth scrolling (only if the design asks for it): Lenis driven by GSAP's ticker, ScrollTrigger kept in step.
// Off under reduced motion: the browser's own scrolling.
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
gsap.registerPlugin(ScrollTrigger);

let lenis: Lenis | null = null;
/** The page's Lenis, when smooth scrolling is on (Neudesk Motion's scroll clock moves it). */
export const getLenis = () => lenis;

export function smooth() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  lenis = new Lenis({ autoRaf: false });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add(time => lenis?.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
}
