// The cookie banner's behaviour is Neudesk's consent runtime (format 2; Neudesk's site guide 16.3): `consentBanner` from
// @neudesk-app/astro/parts reads the page's data block (`data-nd-consent`, Base.astro), asks the site's Worker where the
// visitor is (GET /api/consent/where, 1.5 s at most; no answer gives the rule for everywhere else), holds back every
// service until its category is allowed there, keeps the choice in `nd-consent`, sends each decision to the Worker's
// consent log and turns Global Privacy Control into a no. The site gives it the banner's root (CookieBanner.astro) and
// its motion (../motion/parts.ts): the panel rises in and drops away, Choose folds the settings open; reduced motion: at
// once. A page without the banner would pass null: services are still held back and choices kept.
import { consentBanner as banner } from "@neudesk-app/astro/parts";
import { motion } from "../motion/parts";

export function consentBanner() {
  banner(document.querySelector<HTMLElement>("[data-consent]"), { format: 2, motion });
}
