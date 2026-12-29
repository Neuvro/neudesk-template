// The marquee (docs/kit/07-motion.md section 8, Loops) is Neudesk's part, `marquee` from @neudesk-app/astro/parts, on
// the logos' markup (src/components/sections/Logos.astro): the logos travel left without end, on the compositor
// (transform only), one set after an identical copy so each cycle ends where the next begins. It runs only while on
// screen, stops in a hidden tab, eases to a stop while the pointer is on the logos, and its button pauses it for good
// (WCAG 2.2.2), the button's words crossfading. The loop is the site's (../motion/parts.ts, `loopOf`).
// Reduced motion: no loop at all; the logos wrap, at rest (Logos.astro). The part follows the setting live: switched
// on with the page open, the loop ends and the track goes back to rest; switched off, it runs again.
// Its pace is the token motion.speed.loop, pixels a second: a wider set takes longer, and every loop moves at one speed.
import { marquee, onState } from "@neudesk-app/astro/parts";
import { motion, loopOf } from "../motion/parts";
import { speed } from "../motion/tokens";

export function marquees() {
  for (const root of document.querySelectorAll<HTMLElement>("[data-marquee]")) {
    // Neudesk's Editor shows the button on its still canvas, where nothing moves and it would be hidden (Logos.astro).
    onState(root, option => { root.dataset.button = option; });
    marquee(root, { ...motion, loop: loopOf(speed.loop) });
  }
}
