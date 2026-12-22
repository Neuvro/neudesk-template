// The carousel (docs/kit/07-motion.md section 8) is Neudesk's part, `carousel` from @neudesk-app/astro/parts, on the
// testimonials' markup (src/components/sections/Testimonials.astro): Previous and Next (and the arrow keys inside it)
// slide the track to the next slide, from wherever it is, so a second press mid-way carries on; past the last it
// returns to the first. Slides out of view are inert, and the slide's position ("2 of 3", its words from content) is
// announced and crossfades. Nothing moves on its own. The site gives it its motion (../motion/parts.ts); reduced
// motion: the same states at once.
import { carousel } from "@neudesk-app/astro/parts";
import { motion } from "../motion/parts";

export function carousels() {
  for (const root of document.querySelectorAll<HTMLElement>("[data-carousel]")) carousel(root, motion);
}
