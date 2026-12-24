# Neudesk template site

Neudesk's template site: a website of clearly marked sample content, built with Neuvro's site kit (`docs/kit/`), with
every site feature Neudesk has. A new site starts as a copy of this repository in the owner's own GitHub, deployed on
the owner's own Cloudflare account, behind Cloudflare Access and never indexed until launch. How to start one: `docs/kit/00-setup.md`.

Read `AGENTS.md` (or `CLAUDE.md`) first. Every word on the site is sample content "supplied by the owner"; no company,
person, number, quote or claim is real.

## Run it
Node 22.23.5 (`.nvmrc`; Astro 7.4.13 needs 22.23.4 or later). From `site/`:

```sh
npm ci
npm run dev                  # astro dev, with the dev toolbar (elements carry data-astro-source-file and -loc)
npm run verify               # every check below, both builds, Neudesk's pre-check, the hand-over's dry run
npm run build && npx wrangler dev -c wrangler.production.jsonc --var ACCESS_REQUIRED:false --port 8787
npm run check:pages          # against that Worker: 7 sizes, console, CSP, sideways scroll, other origins, storage, axe, the banner
npm run motion -- http://localhost:8787/    # the load-ins as a timeline
node scripts/record-interaction.mjs http://localhost:8787 tabs    # a change of state as a timeline (marquee, tabs, carousel, accordion, banner; dialog, popover, block-tabs, block-accordion, block-carousel; motion-enter, motion-hover, motion-reveal)
node scripts/screens.mjs http://localhost:8787 ../screens         # every section at the four review sizes
```
`check:consent` and `consent:scan` (in `verify`) run after both builds; the scan's browser part needs Playwright's Chromium
(`npx playwright install chromium`). `wrangler d1 migrations apply CONSENT_DB --local -c wrangler.production.jsonc` once
gives the local Worker its consent log (both migrations), so a choice in the banner answers 204 locally.

## Where things are
| Path | What |
|---|---|
| `neudesk.json` | Neudesk's contract |
| `site/src/content/` | Every word, link, list and setting: `pages/` (home and landing hold `sections` and language rows), `globals/`, the collections, `redirects.json`, `consent.json` (the cookie banner's file, format 2: written by Neudesk's cookie manager, never by hand) |
| `site/src/config/` | `regions.json` (the US at `/`, the UK at `/uk/`; named in `localization.regions`) |
| `site/src/lib/` | `posts.ts` (where the posts come from) and `pictures.ts` (every picture, in the sizes of `shapes.ts`), each with a `.live.ts` that stands in for it on a page drawn when somebody visits; `schema.ts` (the content's shape, checked at build, every region), `content.ts` (the only code that knows files and fields; keys, typed links, the route table, each section's view, the banner's), `regions.ts`, `images.ts`, `contrast.ts`, `tokens.ts` (generated). Keys (`nd`, `ndLink`), language rows, the rich text rule, regions' addresses and the JSON-LD builders come from `@neudesk-app/astro/runtime` |
| `site/src/components/` | `site/` (navigation, footer, cookie banner, `CookiePolicy.astro`: the cookie policy's tables from the consent file, on `/legal/cookies/`), `ui/` (Button in its two named styles, Action, Field, card, section head, page header, rich text, and the building blocks: Dialog, Popover, Tabs, Accordion, Carousel), `sections/` (hero, logos, features, testimonials, pricing, questions, call to action, work, journal, and `Sections.astro`, which draws a page's `sections` in order) |
| `site/src/scripts/` | `motion/` (load-ins, headlines, smooth scrolling, tokens, `parts.ts`: the site's motion for Neudesk's parts, with the accordion's own fade and the marquee's loop), `parts/` (each mounts a part from `@neudesk-app/astro/parts` on the site's markup with the site's motion: the marquee, tabs, carousel, accordion and the cookie banner's `consentBanner` in format 2, which runs Neudesk's consent runtime, and the building blocks' `kit-tabs` and `kit-carousel`; the site's own: the building blocks' `dialog`, `popover` and `details`, the sample form, which posts nowhere, and the design system page's Play and its presets' Replay) |
| `@neudesk-app/motion` in `site/package.json` | Neudesk Motion (`@neudesk-app/motion` 0.1.0, MIT, pinned): `startMotion` in `Base.astro` plays `site/design/motion.json`'s recipes and the knobs of the load-ins (`reveal`) and headlines (`titles`), wrapped in `defineMotion` (`docs/kit/07-motion.md` section 12). Proof: `npm run check:builds`; `npm run check:motion` checks `design/motion.json` |
| `site/src/pages/` | `[...region]/`: home, landing page, contact, work and its projects, journal and its posts, documents, legal and its documents, once per region; `system.astro` (the design system page), 404, `sitemap.xml` |
| `site/design/tokens.json` | The kit's sample tokens (system font); every build makes `src/styles/tokens.css` and `src/lib/tokens.ts` from them (`integrations/tokens.mjs`; `npm run tokens` by hand), and neither is in git. `design` in `neudesk.json` lets people change them in Neudesk |
| `site/integrations/` | `live.mjs`: what the build does while a collection is live (A live journal, below). The test of the site's headers (`headers.test.mjs`). The review build (keys, the manifest with the consent file's format, the forced place for the consent scan), Neudesk's redirects, the security headers and the downloads check are Neudesk's packages, set up in `astro.config.mjs` |
| `docs/project/` | The template's own notes, as the kit describes them (brief, sitemap, content, voice, brand, design, search, integrations, accounts, Figma, decisions, progress) |
| `site/scripts/` | The kit's checks (`check-tokens.mjs`, `check-words.mjs`, `check-pages.mjs`, `check-consent.mjs` (the banner's component check), `record-motion.mjs`, `record-interaction.mjs`, `screens.mjs`), `build-review.mjs`, `tokens.mjs`. Neudesk's own steps are not copied here: they are `@neudesk-app/cli` (`neudesk precheck`, `handover`, `pictures`, `speed`, `compare`, `seo`, `consent scan`, `access`, `d1`) |
| `site/package.json` | Neudesk's packages, each pinned to one version: `@neudesk-app/astro`, `@neudesk-app/consent`, `@neudesk-app/redirects` and `@neudesk-app/headers` (the build), `@neudesk-app/worker` (the Worker), `@neudesk-app/cli` (CI's steps) |
| `site/worker/` | The Worker in front of every path: `index.ts` composes `siteWorker()` from `@neudesk-app/worker` (Access, Neudesk's staging password, the consent routes of format 2: the log, `where`, `seen`, the daily counts and `stats`, rate limited by `CONSENT_LIMIT`; one log line a request); the template has no routes of its own. `site.test.mjs` and `config.test.mjs` test the site's part |
| `site/migrations-neudesk/` | The tables of the live items' database (`NEUDESK_DB`), the packages' own files in their order. Empty while no collection is live |
| `site/migrations/`, `site/migrations-gate/` | The D1 migrations the deploys apply: the consent log (`0001_consent.sql`, then format 2's `0002_consent_v2.sql`: the decision's `choices`, `rule` and `trigger`, and the table `consent_daily`), and staging's gate store. The same tables as `@neudesk-app/worker`'s `sql/` (`worker/site.test.mjs` compares them) |
| `site/wrangler.production.jsonc`, `site/wrangler.staging.jsonc` | The production Worker (`nd-template` here; a new site names its own) and staging, named after it with `-staging`; behind Access, unindexed; each with the `CONSENT_LIMIT` rate limit (30 a minute, its own namespace number); production's daily cron prunes the log and the counts |
| `scripts/what-changed.sh` | What a pull request changes, for CI: a Neudesk publish, or anything else |
| `scripts/guard.mjs`, `scripts/cloudflare/` | The guard CI and every deploy run; the deploys' secrets and variables (`scripts/cloudflare/README.md`; the Access and D1 steps are `neudesk access` and `neudesk d1`) |
| `.github/workflows/` | `ci.yml`, `neudesk-review.yml` (the hand-over), `deploy.yml` (main), `deploy-staging.yml` (`neudesk/staging`), `neudesk-update.yml` (package updates, only when Neudesk asks: `scripts/neudesk-update.mjs`) |

## A live journal
The posts can go live without a build: Neudesk writes a published post to the site's own database, and the pages that show
one (the journal, each post, the home page's latest posts, the sitemap) are drawn from it when somebody visits, then kept
in Cloudflare's cache until the next publish. Every other page is built as before. **It's off here,** because a new site
isn't connected to Neudesk yet. To turn it on, once it is:

1. Take the sample locks on `posts` out of `neudesk.json` (locked content stays on GitHub).
2. Add `"live": true` to the `posts` collection there, in a pull request. Nothing else changes: the build reads it.

- The build then adds the Astro adapter and `worker/live.ts`, and writes its Worker config to `dist/server/wrangler.json`,
  which `deploy.yml` deploys. `npm run build:files` still builds the site as files, for the checks and for staging, whose
  journal shows the posts' files as they were when the collection went live.
- An old address of a post leads to its new one with a 301.
- Pictures added to a live post in Neudesk go to the owner's own Cloudflare storage. That needs two more bindings
  (`@neudesk-app/media`), which aren't in the configs: the owner switches the storage on first.
- Drafts of live posts show on the real page in Neudesk's editor through one more Worker, `<the Worker's name>-review`
  (`worker/review.ts`). `deploy.yml` builds and deploys it after the site; it answers Neudesk's signed requests and nobody
  else. `neudesk-review.yml` adds its style and script files to the build it hands over. Both do nothing with none live.
- A generated share image is drawn at build. A live page shows it while the page still says what the image was drawn from;
  after a change in Neudesk it shares its post's cover until the next build.
- Until the first posts arrive from Neudesk, the pages show the posts' own files. A picture the build doesn't have is left
  out, and the Worker's log says which.
- Proof: `npm run check:live` builds the site with the posts live, runs it here, and compares every one of those pages
  with the built one, words, pictures, head and security headers; then adds, moves and takes down a post with no build. `npm run check:draft` does the same for the review Worker against
  the review build, keys included, and checks that nobody else gets an answer.

## Deploys
Nothing deploys until the repository is set up for it. `deploy.yml` (production, every push to `main`) and
`deploy-staging.yml` (staging, every push to Neudesk's `neudesk/staging`) run only once the repository variable
`CLOUDFLARE_ACCOUNT_ID` is set. `neudesk-review.yml` (the hand-over) runs on every push and passes, sending nothing, until the repository is connected to Neudesk; then Neudesk asks for the first build itself. The
secrets and variables they read: `scripts/cloudflare/README.md`. Each deploy runs the guard (`scripts/guard.mjs`), puts
its Worker behind Access, makes its D1 databases in the EU, and declares its GitHub environment with the address.

A site built from the template: in phase 0 (`docs/kit/00-setup.md`), name the Worker in `site/wrangler.production.jsonc`
and its databases after it (and the same in `wrangler.staging.jsonc`, with `-staging`), set `site` in
`site/astro.config.mjs` and its host in `consent:scan` (`site/package.json`), the addresses in `site/public/robots.txt` and `llms.txt`,
and replace `docs/project/` in phase 1.

## What `neudesk.json` declares, where it is met, and what proves it
The checks: CI (`.github/workflows/ci.yml`) runs every one of them on each pull request; `npm run verify` runs them
locally. On what people publish in Neudesk (`scripts/what-changed.sh`), a check that isn't about the change only reports:
known vulnerabilities, the review build's, and the consent scan unless the consent file changes. "Pre-check" is `npm run check:neudesk` (`neudesk precheck` from `@neudesk-app/cli`, with `--keys dist-review`).

| Entry | Met by | Proved by |
|---|---|---|
| `contract`, `branches` (production `main`, staging `neudesk/staging`, prefix `neudesk/`) | `neudesk.json`; `deploy.yml` on `main`, `deploy-staging.yml` on `neudesk/staging` | Pre-check (contract); `npm test` (`worker/config.test.mjs`); the guard |
| `content.root` `site/src/content` | `site/src/content/` | Pre-check (each pattern matches, each file reads whole) |
| `content.languages` (`translations`, `languages_code`, source `en-US`) | `pages/home.json`, `pages/landing.json`, `consent.json`: words in the `en-US` row, pictures, links, styles and `sections` beside the rows; an `en-GB` row holding only what differs; `content.ts` lays them up per region (`inLanguage`, `@neudesk-app/astro/runtime`) | Pre-check (each file read whole, the source row present, no value on one path twice); the build (each region's merge checked by the schema) |
| `content.files` `pages/home.json` and `pages/landing.json`, each with `lists` (`own.faq.items`, 0 to 12, "question": the page's own questions, none while it shows the shared ones) and `fixed` `sections.*.section` | `components/sections/Faq.astro` in its `accordion` (home) and `list` (landing) variants (list and item keys, an empty question not shown); `Sections.astro` draws `sections` in the file's order; `schema.ts` (1 to 12; each section once, its variant one of its named ones) | Pre-check (Lists: 6 with the menus', and the list and item marks with `--keys`); the build (a 13th question, an unknown section or variant fails the schema) |
| `pages/home.json` and `pages/landing.json` `links`: `hero_cta.link` typed; `hero_secondary_href`, `pricing_href`, `cta_primary.href`, `cta_secondary.href` href, each with its `newTab` field beside it (as the navigation's and the footer's have) | `ui/Action.astro` (`Button` with `data-nd-link`; `opens` for a new tab, said to screen readers in the words of `globals/site.json`); `content.ts` (`hrefOf`, each region's address); `schema.ts` (`link`, a site path or https) | Pre-check (Links: 26 with the navigation's and footer's; every `data-nd-link`; every typed page link's `ref`); the build (an unknown ref fails) |
| `content.files` `pages/*.json` | `pages/work.json`, `journal.json`, `documents.json`, `legal.json`, `contact.json`, `system.json`, `404.json` | Pre-check; `neudesk seo` |
| `globals/site.json` (`fixed`: `lang`) | `globals/site.json` (`lang` the source region's language, checked at build; the interactive parts' words in `ui`; the region links' words); `Base.astro`, `Nav.astro`, `Footer.astro`, the marquee and carousel | Pre-check; the build (schema) |
| `globals/questions.json` with `lists` (`items`, 1 to 12, "question"): the questions every page shows | `content.ts` (`faqView`: a page's own value where `own.faq` in its file has one, else the shared one, each with the key of the file it came from); `pages/home.json` follows the shared ones, `pages/landing.json` has its own list | Pre-check (`--keys`); the build (schema) |
| `components`: thirteen, by section, on every page (`header`, `footer`) and smaller parts (`button`, `card`); `faq` with its `file` and `own` | `src/lib/component.ts` marks each one's element `data-nd-component`, and a button's look `data-nd-variant`, in the review build only | The build (a name `neudesk.json` doesn't have stops it); `check:builds` (nothing of it in production) |
| `globals/navigation.json` `links` (typed: `page`, `project`, `external` in `type` and `to`) and `lists` (`items`, 1 to 8, "link") | `components/site/Nav.astro`; `content.ts` (`hrefOf`) | Pre-check (7 links); the build |
| `globals/footer.json` `links` (typed, each kind its own field: `page` clearing `anchor`, `legal` by `key`, `external`) and `lists` (`columns.*.links`, 1 to 8, "link") | `components/site/Footer.astro`; `content.ts` (`footerHrefOf`) | Pre-check (9 links); the build |
| `localization` (`regions` `site/src/config/regions.json`, `overrides` `rows`) | `regions.json` (`us` at `/` in `en-US`, `uk` at `/uk/` in `en-GB`, following `us`); `pages/[...region]/` builds every page once per region with the same keys; `<html lang>`, `hreflang` (`en-US`, `en-GB`, `x-default`) and the footer's region links in `Base.astro` and `Footer.astro`; the manifest's `region` per page | Pre-check (`localization.regions` there; 356 keys in 30 pages, each pointing at a value); `neudesk seo` (30 pages); the build (a region without a name, or a source language that isn't `globals/site.json`'s, fails) |
| `collections` `posts` (`items: "neudesk"`, a `type` of `article` or `release`, a draft item) | `posts/*.json`, one file each, named by its `slug` (`fileName`); `pages/journal/`; `posts.ts` (published only, newest first) | Pre-check; the build (the draft accepted, never shown) |
| `collections` `projects` (owned by the site) | `projects.json`; `pages/work/` | Pre-check; the build |
| `collections` `legal-documents` (owned by the site) | `legal-documents.json`; `pages/legal/` | Pre-check; the build |
| `collections` `documents` (`items: "neudesk"`, a file field) | `documents.json`; `pages/documents/index.astro` | Pre-check; `downloads()` (`@neudesk-app/redirects`) at build |
| `redirects` (`site/src/content/redirects.json`, at most 1,000) | `redirects.json` (one sample rule); `@neudesk-app/redirects` (its Astro step) writes Neudesk's block into `_redirects` after `public/_redirects` | Pre-check (Redirects); the package's own tests; the build fails on a bad rule or a loop |
| `media` (`site/src/assets/img`, by file, 15 MB) | `src/assets/img/{projects,posts,share,sections,logos,unused}/`; pictures in sections keyed `image` with `<field>_alt` beside them (hero, features, logos); `unused/sample-unused.jpg`, which no content names (for Neudesk's asset clean-up); `lib/images.ts` (any file in the folder resolves) | Pre-check (images folder: 16 files); the build (a missing file fails); `grep -r sample-unused src/content` finds nothing |
| `downloads` (`documents`: `site/public/files`, PDF, collection `documents`, field `file`) | `public/files/sample-document-280c59a0.pdf`; `public/_headers` (`/files/*` as attachments, nosniff) | Pre-check (Downloads); `downloads()` (`@neudesk-app/redirects`) at build; `npm test` (`headers.test.mjs`) |
| `locks`: `legal` delegated, the legal documents' `slug`, `key` and one `status` absolute; `documents` delegated; `releases` with `where` (`type` is `release`); every post's `type` | `neudesk.json` | Pre-check (Locks: 7, two delegated, one `where`) |
| `build.workflow` | `.github/workflows/neudesk-review.yml`: `[main, "neudesk/**", "!neudesk/nue/**", "!neudesk/update-*"]`, `id-token: write`, review build, production build, the consent scan, pictures, speeds on `main`, hand-over | Pre-check (workflow); `npm run check:handover` (dry run within the limits) |
| `siteFiles`: `robots`, `llms`, `favicon`, `appleTouchIcon` | `public/robots.txt`, `public/llms.txt`, `public/favicon.svg`, `public/apple-touch-icon.png`; linked in `Base.astro` | Pre-check (site files) |
| Page search settings: `seo_noindex`, `seo_canonical` in each page file; detail pages' `slug` | `schema.ts`, `content.ts` (`metaOf`, `itemMeta`), `Base.astro` (robots meta, canonical), `pages/sitemap.xml.ts` (noindex pages left out; both regions); the manifest's `slug`, `canonical`, `noindex` slots | Pre-check with `--keys` (44 slots in both regions, each naming a field of its kind); `neudesk seo` (canonical is a page, noindex not in the sitemap) |
| Review build keys (`data-nd-key`, `data-nd-kind`, `data-nd-link`) and the manifest | Every component marks what it shows with `nd` and `ndLink` (`@neudesk-app/astro/runtime`); `@neudesk-app/astro`'s integration (`astro.config.mjs`) keys any value a component leaves unmarked, then writes the manifest from each page's entry (pages in the route table's order, `ref`, `region`; meta units, values with no element of their own, words in code, and `consent: { format, version }`) | Pre-check with `--keys` (every key and link resolves); `npm run check:builds` (production byte for byte the review build without its keys); `neudesk seo` (no `data-nd-` in production) |
| Page pictures and page speeds | `neudesk pictures`, `neudesk speed` (`@neudesk-app/cli`) in `neudesk-review.yml` (optional steps); each region's pictures under its code (`/__neudesk/pictures/uk/...`) | Run locally on the review build |
| Staging gate (Neudesk's password after Access) | `@neudesk-app/worker` (`stagingGate`, in `worker/index.ts`'s `siteWorker()`), `wrangler.staging.jsonc`, `migrations-gate/`, `deploy-staging.yml` | The package's own tests; `npm test` (`site.test.mjs`, `config.test.mjs`); the guard |
| JSON-LD and Open Graph on every page | The JSON-LD builders of `@neudesk-app/astro/runtime`, `Base.astro` | `neudesk seo` |
| Security headers, frame-ancestors only in the review build | `@neudesk-app/headers` (its Astro step in `astro.config.mjs`, given `style: ["'unsafe-inline'"]` for the site's style attributes; `/policy` for the Worker's own answers through `@neudesk-app/worker`) | The package's own tests; `npm test` (`headers.test.mjs`: the site's policy exactly, its own rules after); `check:builds` |
| `consent` (`site/src/content/consent.json`, named nowhere else) | `consent.json` in format 2 (Neudesk's `consent-2.md`; made from format 1 by `neudesk consent upgrade`; from now on written whole by Neudesk's cookie manager, never by hand): version 1, categories `necessary` (required), `preferences`, `analytics`, `marketing`; one service, `neudesk-consent` (the choice, `nd-consent` in localStorage); one rule, `everywhere`, every category but `necessary` off until a yes, asked with a banner, six months; the policy page `/legal/cookies/`, written by the site (`own`); rows `en-US` and `en-GB`, each with every word. `layouts/Base.astro`: `consentHeadScript` first in `<head>` (`data-own`, hashed into the CSP) and the runtime's data block (`consentRuntimeJson`; the review build marks it `data-nd-place` for the forced place); `components/site/CookieBanner.astro` and `scripts/parts/consent.ts` (`consentBanner(root, { format: 2, motion })` from `@neudesk-app/astro/parts`, the runtime's hooks on the site's markup: Accept, Reject, Choose alike; Global Privacy Control as a no, recorded once, its words in the settings; the reloading note); the footer's Cookie settings (`data-consent-open`, `ndConsent("reopen")`, the `optout` words where a rule asks by a link); `components/site/CookiePolicy.astro` (`consentPolicy`'s tables on `/legal/cookies/`). No third-party script, frame or image, so nothing is held with `data-nd-service`. The Worker's consent routes (`@neudesk-app/worker` 0.2: `/api/consent` with `choices`, `rule` and `trigger`, `/where`, `/seen`, the daily counts, `/stats` once the owner stores `NEUDESK_STATS_KEY`; `migrations/0002_consent_v2.sql`; `CONSENT_LIMIT`) | `npm run consent:scan` (`neudesk consent scan --site www.example.com --run`: the production build's pages read, then the review build in Chromium under the rule and with GPC; `consent: ok`; writes `dist-review/__neudesk/consent-scan.json`, handed over); `npm run check:consent` (Accept, Reject and Choose the same element and classes on every page); `check-pages.mjs` (nothing stored before a choice; Accept keeps `nd-consent`; the choice holds on the next page; the footer reopens it; axe clean open); the package's own tests and `npm test` (`site.test.mjs`: format 2's decision, the counts, `where`, the rate limit, `stats` closed) |

`preferences` is its own category, off until the visitor chooses; nothing is stored in it today. The consent log keeps every category's choice in `choices` (format 2, `0002_consent_v2.sql`), `preferences` included;
`analytics` and `marketing` also keep their format 1 columns.

## What else the template shows
| For | What | Met by | Proved by |
|---|---|---|---|
| Local work | A real `astro dev` that starts in seconds | `npm run dev` | Locally: the first page served about 4 s after the start, its elements carrying their source marks |
| | The kit's checks as scripts | `site/scripts/check-tokens.mjs`, `check-words.mjs`, `check-pages.mjs`, `record-motion.mjs`; `neudesk compare` (`@neudesk-app/cli`) | CI |
| | `docs/project/` notes | `docs/project/` (the kit's twelve files, short, for a template with no interview) | By hand: each file dated, no em dash, no secret |
| The Editor | Sections with variants and nested components | `components/sections/`: hero (split, centered), logos (marquee, grid), features (grid, tabs), testimonials (carousel, grid), pricing (cards, rows), questions (accordion, list), call to action (band, split), each built of `ui/` parts (`Button`, `Action`, `SectionHead`, `Card`, `Field`); the variant chosen in content | The build (an unknown variant fails the schema); the screens of every section, each in its variant |
| | Interactions and animations: reveal on scroll, hover states | `scripts/motion/` (load-ins, headline lines), `global.css` and `Card.astro` (hover, focus, press) | `record-motion.mjs` (in view: 60 ms apart in reading order; reduced motion: all at rest) |
| | Motion presets any element carries | `data-motion` (`fade`, `rise`, `scale`, `lift`, `glow`, `reveal`) in `site/src/styles/motion.css`, its timing from `design/tokens.json` `motion.preset` (generated into `tokens.css`), each live on `/system/` | `record-interaction.mjs motion-enter`, `motion-hover`, `motion-reveal`: every frame's opacity, translate, scale and shadow; at rest under reduced motion |
| | A marquee | Logos `marquee` on `/` (Neudesk's `marquee` part, in `scripts/parts/marquee.ts`) | `record-interaction.mjs marquee`: runs on screen, eases to a stop under the pointer, Pause stops it and Play restarts it, at rest under reduced motion |
| | `data-astro-source-*` in dev | `astro.config.mjs` (`devToolbar: { enabled: true }`) | `curl` of `astro dev`: 55 marked elements on a project page |
| | Three widths that differ | Every section by the kit's breakpoints: phones under 640, a middle layout from 640, desktop from 1024 | Measured at 390, 800, 1440: hero 1, 2, 12 columns; features, pricing, testimonials 1, 2, 3; logos grid 2, 3, 6; call to action split 1, 2, 12 |
| Off-screen content, globals, images, order, styles, design system | A marquee, tabs, a carousel, an accordion | Logos `marquee` (`/`), features `tabs` (`/landing/`), testimonials `carousel` (`/`), questions `accordion` (`/`), each Neudesk's part of that name (`@neudesk-app/astro/parts`) with the site's motion: the content off screen is hidden panels, slides, folded answers (`hidden="until-found"`, found by the browser's find in page, opened before or not) and the marquee's copy | `record-interaction.mjs` for each: every frame's opacity, transform and height, interrupted runs and keys included, and at rest under reduced motion; `check-pages.mjs` (axe clean) |
| | Navigation and footer as globals | `globals/navigation.json`, `globals/footer.json` | Pre-check |
| | Images in sections | `Card.astro` (keyed `image`, alt in `cover_alt`); hero, features and logos (keyed `image`, alt in `<field>_alt`) | Pre-check with `--keys` |
| | Sections in a list Neudesk can reorder | `sections` in `pages/home.json` and `pages/landing.json` (`{ section, variant }`, beside the rows); fields named after their section, so a new order changes no key; `sections.*.section` fixed. Not yet a declared `lists` entry: its items differ by section, and the contract's lists want items alike | The build (the order drawn as listed; a section twice fails); the screens |
| | A component with two named styles (Button 1 and 2) | `components/ui/Button.astro`, "style-1" and "style-2", chosen by each button's `style` in content (hero, call to action, every plan) | The build (another value fails); `/system/` shows both by name |
| | A tokens page | `/system/` (`pages/system.astro`, `pages/system.json`): every token of `design/tokens.json` drawn with itself, colours with their contrast, each duration and ease playable | `check-pages.mjs /system/` (axe clean); its screens |
| | Interactive building blocks: a dialog, a popover, tabs, an accordion, a carousel | `components/ui/Dialog.astro`, `Popover.astro`, `Tabs.astro`, `Accordion.astro`, `Carousel.astro` (`docs/kit/05-components.md` section 4, Building blocks), each on `/system/` with sample words in `pages/system.json`; their scripts in `scripts/parts/` | `record-interaction.mjs dialog`, `popover`, `block-tabs`, `block-accordion`, `block-carousel` (and `--reduce`); `check-pages.mjs /system/` (axe clean); each reads whole with JavaScript off |
| Forms, assets, structured data, sharing, accessibility, speed | A contact form posting nowhere that says so | `/contact/` (`scripts/parts/form.ts`, the `form` part): says it sends nothing, above the form and when sent; errors beside fields and in a summary; no request, nothing stored; words kind `form` | `check-pages.mjs` (no request to anywhere, nothing stored); the screens |
| | Media folders with one unused file | `src/assets/img/unused/sample-unused.jpg`, named by no content field, beside five folders of used pictures | Pre-check (16 files); no content names it |
| | JSON-LD per page; `share_*` fields | `@neudesk-app/astro/runtime`'s JSON-LD builders; every page file's `share_title`, `share_description`, `share_image` | `neudesk seo` |
| `shareImages` (`site/src/content/share-images.json`, fonts `site/src/assets/fonts/share`, tokens `site/design/tokens.json`) | Share images, switched off: the design file (`{ "version": 1, "enabled": false }`; Neudesk writes version 4, which this build reads: `format: 4`, `@neudesk-app/share-images` 0.5.1), an empty fonts folder, the design tokens file whose `color` group the design's colors may name, `shareImages()` from `@neudesk-app/share-images` in `astro.config.mjs`, `Base.astro`'s tags in one order (the page's generated card, unless the page keeps its own picture; then its own `share_image`, the item's picture and the site's default), `share_image_alt` beside every `share_image`; the cards' cache in `site/.cache/` (ignored) | Pre-check (contract); the build (nothing drawn while off; `og:image:type` and `og:image:alt` beside a picture); with a design switched on, a card per page at `/og/<region>/<path>.jpg` (the guide's `share-images.md`) |
| | `public/llms.txt` | `public/llms.txt` | Pre-check (site files) |
| | The speed report in the review build | `neudesk speed` (`@neudesk-app/cli`) | Run locally: 4 results, Lighthouse 13.6.0 |
| | Accessibility | Every page, in both regions, and the cookie banner open | `check-pages.mjs`: axe (WCAG 2.2 AA) clean at 1440, with and without reduced motion, and with the banner's settings open |
| Regions and languages | Two regions and two languages, a sample translation, region text marks | `src/config/regions.json` (`us` in `en-US`, `uk` in `en-GB`); `en-GB` rows in `pages/home.json`, `pages/landing.json`, `consent.json`, each saying it is a sample translation; every page built under `/uk/` too, with hreflang. Region text marks (`data-i18n` for an in-place region switch) are not built: no region switch needs them yet | Pre-check (`localization.regions`; keys on 30 pages); `neudesk seo`; `check-pages.mjs` on every `/uk/` page |

## Screens and timelines
`node scripts/screens.mjs <address> <folder>` takes every section on `/`, `/landing/`, `/contact/`, `/system/` and `/uk/`,
each page whole, and the cookie banner (first visit, settings open), at 2560 x 1300 at 1.5x, 1920 x 1080, 1440 x 900 and
1366 x 657, after every load-in has played. `node scripts/record-interaction.mjs <address> <part>` records the marquee,
tabs, carousel, accordion and banner frame by frame (add `--reduce` for reduced motion); `npm run motion` the load-ins.

## Licence
MIT (`LICENSE`): copy it, change it, build a site from it. Neudesk itself, and the names Neuvro and Neudesk, are Neuvro's.
