// Tabs (docs/kit/07-motion.md section 8) are Neudesk's part, `tabs` from @neudesk-app/astro/parts, on the features'
// markup (src/components/sections/Features.astro): the highlight slides to the chosen tab, the panels crossfade, and
// their container eases to the new panel's height, all from wherever they are on screen, so a second choice mid-way
// picks up from there. Arrow keys, Home and End move between tabs and choose (roles tablist, tab, tabpanel). The site
// gives it its motion (../motion/parts.ts); reduced motion: the same states at once.
import { tabs as part } from "@neudesk-app/astro/parts";
import { motion } from "../motion/parts";

export function tabs() {
  for (const root of document.querySelectorAll<HTMLElement>("[data-tabs]")) part(root, motion);
}
