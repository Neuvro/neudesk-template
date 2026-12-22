// Headlines rise line by line from masks (data-split on the heading). The heading keeps its Neudesk key and its words;
// SplitText wraps them in spans in the browser only, and re-splits when fonts load or the width changes.
// Tunable in Neudesk (`titles` in design/motion.json): the rise's duration and ease, and the beat between lines. The
// defaults are the design's tokens.
import { gsap } from "gsap";
import { SplitText } from "gsap/SplitText";
import { defineMotion, knob } from "@neudesk-app/motion";
import { ease } from "./tokens";
gsap.registerPlugin(SplitText);

const easeOf = (name: string) => (ease as Record<string, gsap.EaseFunction>)[name] ?? ease.out;

export const titles = defineMotion("titles", {
  select: "[data-split]",
  knobs: {
    duration: knob.duration("rise"),
    ease: knob.ease("out"),
    beat: knob.stagger("each"),
  },
  mount(el, k, ctx) {
    if (ctx.reduced()) return;
    let tween: gsap.core.Tween | null = null;
    const split = SplitText.create(el, {
      type: "lines",
      mask: "lines",
      aria: "auto",
      autoSplit: true,
      // Once risen, the masks stop clipping: a display line's height (line-height 0.95) is less than its letters',
      // so a mask left in place would cut the descenders (g, p, y) off the line above the next.
      onSplit: self => {
        tween?.kill();
        tween = gsap.from(self.lines, {
          yPercent: 105, duration: k.duration / 1000, ease: easeOf(k.ease), stagger: (k.beat / 1000) * 1.5,
          onComplete: () => { for (const m of self.masks) (m as HTMLElement).style.overflow = "visible"; },
        });
        return tween;
      },
    });
    return () => { tween?.kill(); split.revert(); };
  },
});
