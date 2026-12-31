# 08. SEO

Search engines and AI assistants should understand who the owner is, what they do and what each page is about, and send the right people to it. Most of that is built once, correctly, in the layout; the rest is content the owner keeps current in Neudesk.

## 1. What lives where
| Thing | Where | Who changes it later |
|---|---|---|
| Page title, description, sharing title, description and image | Each page file (`seo_title`, `seo_description`, `share_title`, `share_description`, `share_image`, `share_image_alt`); a project's in its item | The owner, in Neudesk's page settings |
| Indexing and the canonical address | Each page file (`seo_noindex`, `seo_canonical`), the 404's apart | The owner, in Neudesk's page settings (Show in search results, Canonical address) |
| An item's address | Its item's `slug` | The owner, in Neudesk's page settings, with the redirect Neudesk adds; a locked one never changes (section 4) |
| Headings, body, alt text | Content files | The owner, in Neudesk |
| Canonical, Open Graph and card tags, `lang` | `src/layouts/Base.astro`, from the page's settings | Code |
| Structured data (JSON-LD) | Built from the page's visible content (`Base.astro`'s `jsonLd`) | Code; its words come from content |
| `sitemap.xml` | `src/pages/sitemap.xml.ts`, from the route table (`routes` in `src/lib/content.ts`): every page, in every region, but the noindex ones and the 404 | Generated |
| `robots.txt`, `llms.txt` | `public/`, named in `siteFiles` | The owner, in Neudesk's Website settings |
| Redirects | `src/content/redirects.json`, added to `public/_redirects`' own at the build | The owner, in Neudesk's Website settings, Redirects; rules in `public/_redirects` are code, and Neudesk lists them read only |

## 2. Titles and descriptions
- **Every page has its own title,** 30 to 60 characters (`npm run check:seo` warns outside that): the page's subject first, then the name: `Harbour identity | Jane Doe`. Home names who and what: `Jane Doe, brand and product designer`.
- **Every page has its own description,** under 160 characters: what someone finds on the page, in plain words, as a sentence. Not a list of keywords.
- Sharing title and description are empty unless the owner wants different words for social sharing (the layout falls back to the title and description).
- A sharing image for home and every project (1200 x 630, cropped by the layout from the chosen picture), with its description in `share_image_alt`. A page without one gets a designed card once the owner turns them on (Neudesk's site guide, `share-images.md`). Text in a sharing image is large and short.
- Words come from the owner (`09-copy.md`). Draft them only when asked, marked draft.

## 3. Headings and structure
- **One `h1` per page,** saying what the page is. Then `h2` for sections, `h3` inside them, in order, never skipping a level for size (size comes from text styles, not heading levels).
- Landmarks: one `header`, `nav` (labelled), `main` (with `id="main"` for the skip link), `footer`.
- Meaningful link text: says where it goes ("See the Harbour project"), never "click here" or a bare "more".

## 4. Addresses
- Lowercase, hyphens, short, describing the page: `/work/harbour-identity/`. Every address ends with `/` (the starter's `trailingSlash: "always"`; Cloudflare redirects the form without it).
- **Addresses don't change without a redirect.** When an item's `slug` changes in Neudesk, the same publish adds a 301 from the old address. A page moved in code adds its own in `public/_redirects`, in the same pull request, one hop only. A `slug` that must never change is locked in `neudesk.json`:
  ```
  /work/old-slug/  /work/new-slug/  301
  ```
- Replacing an earlier site: map every old address that had traffic or links to its new page, one to one, before launch.
- Every page has a canonical link, absolute, from `site`: the page itself, unless its `seo_canonical` names another page (a site path) or an `https://` address. Point it only at a page that exists and answers 200, never at an address a redirect sends on.

## 5. Sitemap, robots.txt and llms.txt
- The sitemap lists every public page, in the site's order, from the route table that also orders Neudesk's manifest: a page whose `seo_noindex` is true (internal pages such as `/system/`, a page the owner hides from search in Neudesk) and the 404 stay out, and the same flag writes the page's `<meta name="robots" content="noindex">`, so the two never disagree. A new page goes into `routes` in its place.
- `robots.txt` allows everything public and names the sitemap: `Sitemap: https://<domain>/sitemap.xml`. Neudesk writes this file whole from its settings, so keep it plain; until the site's address is set in Neudesk, it keeps this `Sitemap:` line as it is.
- `llms.txt`: a short plain-text summary of who the owner is and the site's key pages, for AI assistants; written by the owner (Neudesk's Website settings, Search appearance). Empty until written; an empty file isn't a problem.
- Staging and pre-launch addresses are never indexed (Access in front, `X-Robots-Tag: noindex`, `Disallow: /`).

## 6. Structured data
JSON-LD, built from what the page shows, never claiming anything the page doesn't say:
- **Home:** `WebSite` (name, url) and `Person` (or `Organization`): name, job title, the profiles the owner lists as `sameAs` (only accounts they confirm are theirs), image if their photo is on the page.
- **A project:** `CreativeWork` (name, description, date, image, creator), from the item's fields. The starter does this on `work/[slug].astro`.
- **Detail pages:** `BreadcrumbList` matching the visible breadcrumb, if there is one.
- **Never:** invented reviews, ratings, awards, clients, prices or FAQs that aren't on the page.
- Check with the Rich Results Test or the Schema Markup Validator after launch.

## 7. Pictures
- Alt text from content, describing what the picture shows and why it's there (`09-copy.md` section 5). Decorative pictures: empty alt.
- Descriptive file names (`harbour-identity-poster.webp`), not `IMG_0042`.
- Astro's `<Image>` / `<Picture>` makes the sizes and modern formats: `widths={WIDTHS}`, and `sizes={sizesOf({ sm: 1 / 2, md: 5 / 12 })}`, the picture's share of the page's width from each breakpoint, read off the frame (both in `src/lib/images.ts`; `Media` and `Card` take `sizes` from their caller). Width and height always set; lazy below the first screen; the first screen's main picture loads eagerly with `fetchpriority="high"` (`Media` adds it).
- A picture or a font is a file of its own, never written into a page or a style as data (`assetsInlineLimit: 0` in `astro.config.mjs`). `npm run check:seo` fails on one that is, and on a picture in one width only.

## 8. Speed (it's part of search)
Google's "good" thresholds for real visitors: **Largest Contentful Paint within 2.5 s, Interaction to Next Paint within 200 ms, Cumulative Layout Shift under 0.1.**
- Static HTML, no client framework, scripts bundled and deferred: the starter's baseline is fast. Keep it that way.
- Fonts: woff2, only the weights used, `font-display: swap`, the main text face preloaded.
- Motion never delays the main content: the first screen's load-in starts at once (never waiting on a timer or the fonts), and nothing the first screen needs is hidden without a script running.
- No layout shift: pictures sized, fonts with matched fallbacks, nothing inserted above content after load.
- Measure: `neudesk speed` (`@neudesk-app/cli`; Lighthouse, lab) locally and in the review workflow; after launch, real-visitor data in Search Console's Core Web Vitals report.

## 9. More than one language
The starter does this for its two regions (`03-neudesk.md` section 5.6): each language's pages under its prefix, `hreflang` links between them (and `x-default`), the sitemap listing the alternates, `lang` on each page.

## 10. Analytics
None by default. A site needs no analytics to rank. If the owner wants numbers: their written OK, a consent category, the host in the CSP, an entry in the cookie and storage inventory, and nothing loaded before consent (`12-security-privacy.md`). Search Console needs nothing on the site (verify the domain by DNS). Neudesk reads Search Console, Analytics and Semrush server to server once the owner connects them in Neudesk's Integrations; nothing is added to the site. Analytics loaded after consent counts only visitors who allowed it, and Neudesk's Traffic says so: never load the tag earlier to raise the numbers.

## 11. Launch
In order, with the owner:
1. Every page approved; no placeholder left (`grep -rn "supplied by the owner" src/content` finds nothing); `npm run verify` and the page checks pass (`11-quality.md`).
2. **The domain on Cloudflare:** the domain's DNS on the owner's Cloudflare account; the Worker's Settings, Domains and Routes, **Add Custom Domain** for the main host (choose `www.` or the bare domain, once). The other host redirects to it (a Cloudflare Redirect Rule, 301).
3. `site` in `astro.config.mjs` and the repository variable `LIVE_URL` set to the domain; `workers_dev: false` in `wrangler.production.jsonc`, so only one address serves the site. Merge; the deploy records the new address.
4. Access and `noindex` off for production, in one pull request: `launched` to `true` in `scripts/launched.json`; `ACCESS_REQUIRED` and `NOINDEX` to `"false"` in `wrangler.production.jsonc`; and the Access steps out of `deploy.yml` (the step before the deploy, and the two for the first deploy after it), or the next deploy puts it back. The guard and the Worker configs' test read `launched.json`, so neither is edited: they refuse a site opened by one of the two alone, and hold staging to Access, `noindex` and its password as before. Then the owner removes the production Worker's app in Zero Trust, Access. Staging keeps all of it.
5. `robots.txt` allows crawling and names the sitemap on the domain.
6. Check on the domain: every page answers 200, a missing page 404, redirects 301 once, the security headers present, `frame-ancestors 'none'`, sharing tags with absolute addresses (a platform's link preview tool).
7. **Google Search Console:** a Domain property, verified by DNS (a TXT record on Cloudflare), the sitemap submitted. Bing Webmaster Tools (import from Search Console).
8. Record the launch in `docs/project/progress.md` and `decisions.md`. Watch Search Console's indexing and the Core Web Vitals report over the following weeks.
