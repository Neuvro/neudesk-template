# Decisions
Last changed: Dec 22 2026

Settled questions about the template, newest first. Don't reopen one without the owner.

| Date | Question | Answer | Who |
|---|---|---|---|
| Dec 9 2026 | Neudesk's code in the site: copies or its packages? | Its npm packages, each pinned to one exact version, so a fix reaches the site as a version. | Novensum |
| Dec 9 2026 | The security headers and the Worker? | `@neudesk-app/headers` and `@neudesk-app/worker`. The site adds `'unsafe-inline'` for styles in `astro.config.mjs`, because its markup carries style attributes for layout and motion, and no other source. The D1 migrations stay the site's own: the deploys apply `migrations/` to the consent log and `migrations-gate/` to staging's gate store. | Novensum |
| Dec 9 2026 | The interactive behaviour: the site's own scripts or Neudesk's parts? | Neudesk's parts (`@neudesk-app/astro/parts`) for the accordion, tabs, carousel, marquee, form and banner. Each `src/scripts/parts/` module mounts its part on the site's own markup, classes and words, with the site's motion (`src/scripts/motion/parts.ts`). The sample form posts nowhere and says so. | Novensum |
| Nov 21 2026 | Does the design system page go in Neudesk's manifest? (The kit, `05-components.md` section 6, leaves it out.) | Yes, here: `/system/` is in the manifest with ref `system`, noindex and out of the sitemap, its words in `pages/system.json`. | Novensum |
| Nov 21 2026 | How do sections take an order Neudesk can change? | Each sectioned page lists `sections` (`{ section, variant }`) beside its language rows; a section's fields are named after it (`hero_title`), so reordering never changes a key. `sections.*.section` is `fixed`; the variant is a choice in content. | Novensum |
| Nov 21 2026 | The marquee's pace (the kit has no token for a loop's pace) | Each logo crosses one logo's width in five `motion.duration.rise` (`src/scripts/parts/marquee.ts`, `PACE`), about 40 px a second at the sample sizes. | Novensum |
| Nov 21 2026 | The second region and language | The UK (`uk`, `/uk/`, `en-GB`), following the US (`us`, `/`, `en-US`, the source). Its words are a sample translation, said so on the page. | Novensum |
| Nov 21 2026 | Third parties | None. No script, font, tracker or embed from another origin. | Novensum (the kit's default) |
