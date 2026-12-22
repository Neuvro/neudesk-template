// The accordion (docs/kit/07-motion.md section 8, a fold) is Neudesk's part, `accordion` from
// @neudesk-app/astro/parts, on the questions' markup (src/components/sections/Faq.astro): each question opens and closes
// its answer, the height easing from wherever it is (interruptible), the answer fading in a beat after, the mark
// turning (CSS). Arrow keys, Home and End move between questions. A closed answer is hidden="until-found", so find in
// page opens it. The site gives it its motion (../motion/parts.ts, `accordionMotion`); reduced motion: the same states
// at once.
import { accordion } from "@neudesk-app/astro/parts";
import { accordionMotion } from "../motion/parts";

export function accordions() {
  for (const root of document.querySelectorAll<HTMLElement>("[data-accordion]")) accordion(root, accordionMotion);
}
