// Load-ins: each block reveals on its own as it enters, in reading order, 60 ms apart, never more than 480 ms after
// the first. Content already above the window shows at once. Reduced motion: nothing moves, everything shows.
// Unseen, a block is only clear, never `visibility: hidden`: the Tab key would pass over every link and button still under
// the window. One that takes the focus before it has come in shows at once, and its rise is left alone: a press gives the
// focus too, and a button that jumped under the pointer would miss its click.
// Tunable in Neudesk (`reveal` in design/motion.json): the fade's and the rise's durations, the ease, how far it rises
// and the beat between blocks. The defaults are the design's tokens.
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { defineMotion, knob } from "@neudesk-app/motion";
import { enters } from "./enter";
import { ease } from "./tokens";
gsap.registerPlugin(ScrollTrigger);

const easeOf = (name: string) => (ease as Record<string, gsap.EaseFunction>)[name] ?? ease.out;
const s = (ms: number) => ms / 1000;

const reveal = defineMotion("reveal", {
  knobs: {
    fade: knob.duration("reveal"),
    rise: knob.duration("rise"),
    ease: knob.ease("out"),
    distance: knob.distance("rise"),
    beat: knob.stagger("each"),
    cap: knob.stagger("cap"),
  },
  mount(_page, k, ctx) {
    if (ctx.reduced()) return;
    const els = gsap.utils.toArray<HTMLElement>("[data-reveal], [data-reveal-list] > *");
    const g = gsap.context(() => {
      gsap.set(els, { opacity: 0, y: k.distance });
      ScrollTrigger.batch(els, {
        start: enters,
        once: true,
        onEnter: batch => {
          const past = batch.filter(el => el.getBoundingClientRect().bottom < 0);
          if (past.length) gsap.set(past, { opacity: 1, y: 0 });
          const now = batch.filter(el => !past.includes(el));
          if (!now.length) return;
          const each = now.length > 1 ? Math.min(s(k.beat), s(k.cap) / (now.length - 1)) : 0;
          gsap.to(now, { opacity: 1, duration: s(k.fade), ease: easeOf(k.ease), stagger: each });
          gsap.to(now, { y: 0, duration: s(k.rise), ease: easeOf(k.ease), stagger: each, clearProps: "transform" });
        },
      });
    });
    const focused = (e: FocusEvent) => {
      const block = els.find(el => el.contains(e.target as Node));
      if (block) { gsap.killTweensOf(block, "opacity"); gsap.set(block, { opacity: 1 }); }
    };
    document.addEventListener("focusin", focused);
    return () => { document.removeEventListener("focusin", focused); g.revert(); for (const t of ScrollTrigger.getAll()) if (els.includes(t.trigger as HTMLElement)) t.kill(); gsap.set(els, { clearProps: "opacity,transform" }); };
  },
});

export function start() {
  reveal();
  document.documentElement.classList.add("motion-ready");
}
