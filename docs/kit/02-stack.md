# 02. The stack

What the site is built with, why, the exact versions, where every file is, and how they fit. The starter (`docs/kit/00-setup.md` step 4) already holds all of it, proven by its own checks: both builds, every check, Neudesk's pre-check and hand-over dry run, the headers under the real Worker, the page checks with axe, and recorded timelines of the load-ins and of the marquee, tabs, carousel and accordion, with no console error.

## 1. The pieces
The versions here are those of the day this was written; `site/package.json` has the ones in use.

| Piece | Version (pinned) | What it does |
|---|---|---|
| **Astro** | in `site/package.json` | Builds every page to plain HTML at build time (`output: "static"`). No server, no client router. |
| **Tailwind CSS** | 4.3.5 (with `@tailwindcss/vite` 4.3.5) | Styling through utility classes, with a **closed theme**: only the design's tokens exist (`04-foundations.md`). |
| **GSAP** | 3.15.1 | Motion: ScrollTrigger, CustomEase, SplitText, Flip and the other plugins ship in the one npm package, free for any website under GSAP's own license, which isn't an open source one (section 6). Bundled with the site, never from a CDN. |
| **Lenis** | 1.3.27 (optional) | Smooth scrolling, if the design asks for it (`07-motion.md` section 6). Off under reduced motion. |
| **TypeScript** | 6.0.3 | Types for the loaders, schemas and scripts. `astro check` runs it (it accepts TypeScript 5 and 6). |
| **Zod** | the one Astro ships (`astro/zod`) | The content's schemas: a wrong value fails the build. |
| **Cloudflare Workers** (static assets and one Worker) | Wrangler 4.171.0 | Hosts the built files on the owner's account, a small Worker in front of them. `_headers` and `_redirects` apply. |
| **GitHub** and **GitHub Actions** | | The code, pull requests, CI, the deploy, Neudesk's connection. Actions pinned by commit. |
| **Playwright** | 1.65.1 | Browser checks, motion timelines, Neudesk's page pictures. |
| **Lighthouse** and **chrome-launcher** | 13.6.0, 1.2.3 | Lab page speeds for Neudesk (`03-neudesk.md` section 8). |
| **Node** | 22.23.5 exactly in `.nvmrc` (`engines`: 22.23.4 or later) | Builds and scripts. Astro refuses Node before 22.23.4. `.nvmrc` names an exact version, never a bare `22`: GitHub's runner resolves a bare major to the Node it has cached, which can be older (a test site's CI got 22.22.3 and stopped at `astro check`). |

## 2. Versions
- **Exact versions only** (`--save-exact`), and `package-lock.json` committed. `npm ci` in CI.
- Upgrades are their own pull request, one major at a time, with every check run (`11-quality.md`). Security fixes go in as they come (Dependabot opens them).
- A new dependency needs a reason in `docs/project/decisions.md`. Prefer the platform and what is already here. A dependency that loads anything from another origin at runtime needs the owner's written OK (`12-security-privacy.md`).
- If a version here is older than npm's latest when you set up, start from these (they are the proven set) and upgrade afterwards, one at a time, with the checks.

## 3. Where everything is
The site is in `site/`, and its commands run there. Paths in these docs are inside `site/`, except the ones at the repository's root:
```
AGENTS.md, CLAUDE.md          the instruction set
neudesk.json                  Neudesk's contract file (03-neudesk.md); its paths start at the root (`site/src/content`)
docs/                         this kit, and the site's own docs (docs/project/)
scripts/guard.mjs             refuses a deploy that would be public or indexed before launch, or with another site's names
scripts/launched.json         whether the site is public: false until launch day (08-seo.md section 11)
scripts/neudesk-update.mjs    what neudesk-update.yml runs
scripts/cloudflare/README.md  the deploys' secrets and variables
.github/workflows/
  ci.yml                      every pull request: "Build and code checks"
  neudesk-review.yml          every push to main and Neudesk's branches: the review build to Neudesk
  deploy.yml                  every push to main: build and deploy production
  deploy-staging.yml          every push to neudesk/staging: build and deploy staging
  neudesk-update.yml          only when Neudesk asks for a package update: npm writes it, Neudesk checks it
.github/dependabot.yml        security and version updates
```
Inside `site/`:
```
astro.config.mjs              Astro: static, trailing slashes, Tailwind, the integrations
package.json                  dependencies, each pinned; Neudesk's packages (Neudesk's site guide, packages.md): astro,
                              consent, headers, motion, redirects and share-images (the build), worker (the Worker) and
                              cli (CI's steps), never copied into the site (03-neudesk.md)
wrangler.production.jsonc     the production Worker: dist/, the Worker in front, the consent log's database
wrangler.staging.jsonc        staging: the same, its name ending -staging, with the staging gate's database
design/tokens.json            the design tokens, exported from Figma's variables (04-foundations.md)
design/motion.json            Neudesk Motion's recipes and the values tuned in Neudesk (07-motion.md section 12)
integrations/                 the test of the site's headers
worker/index.ts               the Worker: Access, the staging password, the consent log (@neudesk-app/worker)
migrations/, migrations-gate/ the tables of the consent log and of the staging gate
scripts/
  tokens.mjs                  design/tokens.json to src/styles/tokens.css and src/lib/tokens.ts
  check-tokens.mjs            fails on a literal colour, size, duration or an off-scale class
  check-words.mjs             fails on words a visitor reads that live in code
  check-consent.mjs           the cookie banner's file, inventory and stored names agree
  check-pages.mjs             every built page in a browser: errors, sideways scroll, other origins, axe
  record-motion.mjs           load-ins as a timeline (07-motion.md section 9)
  record-interaction.mjs      a change of state as a timeline: the marquee, tabs, carousel, accordion, banner and the rest
  screens.mjs                 every section at the review sizes
  build-review.mjs            the review build (any OS)
                              Neudesk's own checks and steps are @neudesk-app/cli, run as `neudesk <command>`: precheck
                              (the contract), compare (production clean of Neudesk, equal to the review build without
                              its keys), doctor (what a person couldn't edit), seo, handover, pictures, speed
src/
  content/                    every word: content.root in neudesk.json
    pages/<page>.json         one file per page, named after its address (/ is home.json); a sectioned page lists
                              its `sections`
    globals/                  site.json, navigation.json, footer.json
    <collection>.json         { "items": [...] } for lists: posts, projects, documents, legal documents
    redirects.json, consent.json, share-images.json
                              files Neudesk writes: redirects, the cookie banner, the share picture's design
  config/                     regions.json (each region's address and language)
  assets/img/                 every picture content names: media.dir in neudesk.json
  assets/fonts/share/         the share pictures' fonts, written by Neudesk
  lib/
    schema.ts                 the content's shape (Zod)
    content.ts                the loaders: validated values with their Neudesk keys; link resolving; the route table
    regions.ts                each region's addresses
    images.ts                 any picture in src/assets/img by its name
    videos.ts                 any video (MP4, WebM) in src/assets/img by its name
    tokens.ts                 generated: motion and breakpoint values for scripts
    contrast.ts               WCAG contrast ratios between tokens' colours, for the design system page
  styles/
    tokens.css                generated: Tailwind's closed theme
    global.css                Tailwind, the token import, layout utilities, base rules
    motion.css                motion any element can carry (07-motion.md section 11)
  components/
    ui/                       atoms and building blocks: Button (style 1 and 2), Action, Field, Media, SectionHead, Card,
                              PageHeader, Prose; Dialog, Popover, Tabs, Accordion, Carousel (05-components.md)
    sections/                 page sections built from atoms, each with its named variants: Hero, Logos, Features, Work,
                              Journal, Testimonials, Pricing, Faq, Cta; Sections.astro draws a page's `sections`
    site/                     the site's frame: Nav, Footer, CookieBanner
  layouts/Base.astro          every page's head, frame and manifest entry
  pages/                      routes: [...region]/ (every page, once per region), system.astro (the design system page,
                              05-components.md section 6), 404.astro, sitemap.xml.ts
  scripts/motion/             GSAP modules: tokens.ts, reveal.ts, title.ts, smooth.ts, still.ts, parts.ts (the site's
                              motion for Neudesk's parts)
  scripts/parts/              one module per interactive part, mounted on the site's own markup (05-components.md)
public/                       files served as they are: robots.txt, llms.txt, the icons, files/ (downloads), and the
                              site's own _headers and _redirects rules
```
Internal pages (a live style guide at `/system/`, `05-components.md`) are marked `noindex` (`seo_noindex: true`), which leaves them out of the sitemap.

## 4. Astro
`astro.config.mjs`:
- `site`: the live address (canonical links, the sitemap, sharing tags).
- `output: "static"`, `trailingSlash: "always"`, `build.format: "directory"`: every page is `/<path>/index.html`, served at `/<path>/`. Neudesk's manifest and page settings name pages by these addresses.
- `build.inlineStylesheets: "never"`: styles are files, so the CSP stays strict.
- `licenses()` (`integrations/licenses.mjs`) writes `/licenses.txt` in every build: the license of each package in the site's scripts, read from what is installed, and of each font with its license beside it in `src/assets/fonts`. Most open source licenses ask for it, so leave it in.
- Integrations in this order: `neudesk()` (`@neudesk-app/astro`), `shareImages()` (`@neudesk-app/share-images/astro`), `redirects()` (`@neudesk-app/redirects/astro`), `securityHeaders({ style })` (`@neudesk-app/headers/astro`; headers after them, so they see the final HTML), then `downloads()` (`@neudesk-app/redirects/astro`, which checks the downloads against the headers). The sitemap is the site's own page (`src/pages/sitemap.xml.ts`), from the route table, so it leaves out the pages marked `noindex` (`08-seo.md` section 5).

**Pages read content only through loaders.** A page imports from `src/lib/content.ts` and never reads a JSON file itself. `content.ts` **imports** the JSON files (`import homeJson from "../content/pages/home.json"`), never Astro's `getEntry()` or `getCollection()`: Neudesk's build step keys only what is imported. A loader validates its file with its schema and returns `{ data, key }`: the values, and each field's Neudesk key (`pages/home.json#hero_title`). Components get words through props and pass keys to `nd()`.

```astro
---
import Base from "../layouts/Base.astro";
import { home, metaOf } from "../lib/content";
import { nd } from "@neudesk-app/astro/runtime";
const { data: h, key: k } = home;
---
<Base meta={metaOf(home)} path="/" ref="home">
  <main id="main" class="wrap">
    <h1 class="text-display" data-reveal {...nd(k.hero_title)}>{h.hero_title}</h1>
  </main>
</Base>
```

**Adding a page:** its content file `src/content/pages/<name>.json` (named after its address, with the page settings of `03-neudesk.md` section 5.2), its schema in `schema.ts`, its loader in `content.ts`, its route in `src/pages/[...region]/`, its `ref` in the page map `hrefOf` uses, and its place in the route table (`routes` in `content.ts`: the manifest's order, the sitemap and its indexing; `Base.astro` fails the build for a page that isn't there). Then `npm run verify`.

**Adding a collection** (projects, writing, talks): one file `src/content/<name>.json` holding `{ "items": [...] }`, each item with a whole-number `id` and a `status`; its schema accepts a `"draft"` item with empty fields; its loader shows only `"published"` items; its entry in `neudesk.json` (`03-neudesk.md` section 4); its detail route with `getStaticPaths`.

**Scripts** in `.astro` files are bundled by Astro into `/_astro/*.js` (no inline code). The one inline script, in `Base.astro`, is marked `data-own`, and its hash goes into the CSP at build. Any other inline script stops the build, so `astro.config.mjs` sets `vite.build.assetsInlineLimit` to `0`: Astro would otherwise write a small component's script into the page itself.

**Page transitions:** the browser's own cross-document view transitions (`@view-transition { navigation: auto; }` in `global.css`, off under reduced motion). No client router: each page loads fresh, so scripts start clean on every page (`07-motion.md` section 7).

**Images:** `src/lib/images.ts` finds any file under `src/assets/img/` by its path there (`projects/cover.webp`), at any depth, so a picture Neudesk adds works without a code change. Render with Astro's `<Image>` or `<Picture>` (sizes, formats and lazy loading), never a raw `<img>` to a source file.

## 5. Tailwind
- `src/styles/global.css` imports Tailwind, then the generated `tokens.css`, then defines the few layout utilities (`wrap`, `section`) from tokens.
- **The theme is closed and static.** `tokens.css` resets every namespace (`--color-*: initial`, `--spacing-*: initial` and the rest) and defines only the design's values, as `@theme static`, so every token is a CSS variable whether or not a class uses it (`04-foundations.md` section 1). `bg-red-500`, `p-25` or `rounded-3xl` make no CSS at all. The class names are the token names: `bg-surface`, `text-fg-muted`, `px-32`, `gap-24`, `rounded-pill`, `text-display`, `shadow-raised`.
- **Spacing classes are pixels on the design's scale:** `px-32` is 32px (`--spacing-32`). `npm run tokens:check` fails on a step not on the scale and on any arbitrary value (`w-[13px]`, `bg-[#fff]`).
- Responsive variants use the token breakpoints: `sm:`, `md:`, `lg:`, `xl:` (`06-layout-responsive.md`).
- **In a component's `<style>`,** a width is `@variant`, written inside the rule, with `@reference` on top (`tokens:check` refuses a width in pixels):
  ```css
  @reference "../../styles/global.css";
  .card { padding: var(--spacing-16);
    @variant md { padding: var(--spacing-32); }   /* right: stays this component's own */
  }
  @variant md { .card { padding: var(--spacing-32); } }   /* wrong: loses the component's scope, so it is too weak here and reaches other components */
  ```
- Repeated class sets become a component, not `@apply` (`05-components.md`).
- In CSS files outside `tokens.css`, use `var(--token)` only.

## 6. GSAP
- **Its license** ([gsap.com](https://gsap.com/community/standard-license/)) lets any website use it for free, asks that its notice stays in the code, and forbids it in tools where people build animations without code that compete with Webflow's. The build keeps the notice (`integrations/licenses.mjs`).
- Import from the package, register only the plugins a module uses: `import { gsap } from "gsap"; import { ScrollTrigger } from "gsap/ScrollTrigger"; gsap.registerPlugin(ScrollTrigger);`.
- Durations, eases and staggers come from `src/scripts/motion/tokens.ts` (built from the generated `src/lib/tokens.ts`; the eases are CustomEase curves of the token beziers, so CSS and GSAP move alike).
- Every module starts inside `gsap.matchMedia()` with `(prefers-reduced-motion: no-preference)`, so reduced motion gets nothing and everything shows at rest. The patterns: `07-motion.md`.

## 7. Cloudflare Workers
Two Workers on the owner's account, each from its own file: `wrangler.production.jsonc` and `wrangler.staging.jsonc` (production's name with `-staging`). Each serves `dist/` as static assets with the site's Worker (`worker/index.ts`) in front of every path (`run_worker_first`).
- **The Worker is Neudesk's package** (`siteWorker()` from `@neudesk-app/worker`), configured, not written: it asks for a Cloudflare Access login until launch, for Neudesk's staging password on staging, keeps the consent log in the site's own D1, and writes one log line a request. It refuses everything (403) until Access is attached, so nothing is public by mistake.
- The databases are named after the Worker, made in the EU by the deploy (`neudesk d1`), their tables from `migrations/` and `migrations-gate/`.
- `_headers` (written by the build, then `public/_headers`' own rules) and `_redirects` (`public/_redirects`, then Neudesk's) apply to every response.
- `html_handling: auto-trailing-slash` serves `/work/` from `work/index.html` and redirects `/work` to `/work/`. `not_found_handling: 404-page` answers unknown paths with `404.html` and status 404.
- At launch, the domain is added as a Custom Domain on the Worker, and `workers_dev` is set to `false` (`08-seo.md` section 11).
- A route of the site's own (a form endpoint) is added in `worker/index.ts`, with its own secrets as Worker secrets, and the owner's OK (`12-security-privacy.md`).

## 8. GitHub Actions
- **Actions pinned by commit SHA** with the version in a comment (`actions/checkout@fbc6f3992d24b796d5a048ff273f7fcc4a7b6c09 # v5.1.0`). Dependabot proposes updates.
- **Least permission:** `permissions: contents: read` everywhere; `id-token: write` only on the review-build and package-update workflows (Neudesk's proof of origin).
- **ci.yml** runs on every pull request into `main`: the guard, tokens, words, types, both builds, the build comparison, Neudesk's pre-check, the consent check, the hand-over dry run. Its job, "Build and code checks", is the required check. Its other job, "Browser checks" (the pages and the load-ins in a browser), runs only when started by hand (Actions, CI, Run workflow), so it costs no minutes on every pull request: start it, or run `npm run check:pages` on your machine, before merging anything a visitor sees (`11-quality.md` C9 and C11).
- **deploy.yml** runs on every push to `main`, and deploys no other branch, also when it's started by hand: the guard, the build, Access, the databases, `wrangler deploy`. Its job declares `environment: production` with `url: ${{ vars.LIVE_URL }}`. Its secrets and variables: `scripts/cloudflare/README.md`.
- **deploy-staging.yml** does the same for staging on every push to `neudesk/staging`, with `environment: staging` and `STAGING_URL`.
- **neudesk-update.yml** does nothing until Neudesk asks for a package update. npm then writes `package.json` and the lockfile without running any package's code (`ignore-scripts=true` in `site/.npmrc`: keep it), and Neudesk checks both before it opens a pull request.
- **neudesk-review.yml** runs on every push to any branch (never `neudesk/nue/**`, `neudesk/update-*`, `dependabot/**` or `renovate/**`), and on Neudesk's `neudesk-build` event; it sends nothing until the repository is connected (`03-neudesk.md` section 8).

## 9. Commands
| Command | Does |
|---|---|
| `npm run dev` | Local site with live reload |
| `npm run build` | Production build into `dist/` |
| `npm run build:review` | Review build into `dist-review/` (keys, manifest, framed by Neudesk) |
| `npm run preview` | Serves `dist/` locally |
| `npm run tokens` | Regenerates `tokens.css` and `tokens.ts` from `design/tokens.json` |
| `npm run tokens:check` | No literal values, no off-scale classes |
| `npm run words` | No words in code |
| `npm run check` | Types (`astro check`) |
| `npm run check:builds` | Production clean; review equals production but for Neudesk's keys |
| `npm run check:neudesk` | Neudesk's contract and every key resolving |
| `npm run check:handover` | The review build within the hand-over's limits |
| `npm run verify` | All of the above, in order |
| `npm run serve` | Serves `dist/` on `http://localhost:8787` as the Worker does, with the real headers and no login (after `npm run build`) |
| `npx --no-install neudesk doctor dist-review` | Every value on every page nobody could edit, by page and key (after `npm run build:review`) |
| `npm run check:pages` | Every built page in a browser at 7 sizes, axe (against `npm run serve`) |
| `npm run motion -- <url>` | The load-ins as a timeline |
| `npm run interaction -- <base url> <part>` | A part's changes of state as a timeline (`marquee`, `tabs`, `carousel`, `accordion` and the rest `scripts/record-interaction.mjs` lists) |
