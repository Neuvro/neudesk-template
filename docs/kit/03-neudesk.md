# 03. Building for Neudesk

How to build the site so that, once it is connected, the owner edits every word, picture, page setting, project and link in Neudesk, publishes in one click, and the live site never carries anything of Neudesk. This is Neudesk's site contract, version 1, written for this kit. "The starter" is this repository as you copied it: it meets every rule here; when you add to it, keep meeting them. Paths are inside `site/`, as everywhere in the kit (`README.md`), except in `neudesk.json` itself, which names them from the repository's root.

When this file and Neudesk's checker disagree, the checker wins: tell the owner, who tells Novensum.

## 1. What Neudesk does with the site
1. **Reads.** Once connected, on every push to `main`, Neudesk reads `neudesk.json` and the content files it names (only those, and only files that changed), and keeps a copy of their values, one per key (`pages/home.json#hero_title`).
2. **Shows.** The site's own CI builds a **review build** (production plus keys, a manifest, page pictures and lab speeds) and hands it to Neudesk. Neudesk serves it, to the workspace's signed-in members only, in its visual editor and Pages.
3. **Changes, as drafts.** The owner changes words on the page, page settings, projects, pictures, links, robots.txt and llms.txt. Every change is a draft in Neudesk until published. Nothing touches the repository.
4. **Publishes.** Publish writes the drafts as **one commit** on a branch `neudesk/p<number>`, editing each JSON file surgically (only the changed characters; indentation, key order and the last newline kept), and opens a pull request into `main`. The site's CI runs on it like any other. Neudesk merges it (squash) once the site's own checks pass and GitHub allows.
5. **Goes live.** The merge starts the site's own deploy. When GitHub records the `production` deployment as successful, Neudesk marks the publish live.
6. **Puts back.** Any live change, or a whole publish, can be put back: a new publish that restores the earlier values, items and files.
7. **Stays out of production.** No script, tag, attribute, request or origin of Neudesk's is ever in the live site.
8. **Leaves one name alone.** Neudesk refuses builds of any branch under `neudesk/nue/`: never deploy one, and never give its CI a secret.

## 2. What lights up which part of Neudesk
| In Neudesk | What the site must have | In the starter |
|---|---|---|
| Visual editor: click any word and change it | Every word in JSON (section 3); `data-nd-key` on every element showing a value in the review build (section 7) | `nd()` from `@neudesk-app/astro/runtime`, the loaders' keys; `@neudesk-app/astro` keys any value left unmarked |
| Visual editor: click a picture and change it | Pictures in `media.dir`, keyed with kind `image`, alt text in `<field>_alt` (section 5.8) | `src/lib/images.ts`, `cover` and `cover_alt` |
| Pages: every page, in the site's order, with its picture | The manifest's `pages` in order, each with `picture` (section 7.5) | `@neudesk-app/astro` (the manifest), `neudesk pictures` (`@neudesk-app/cli`) |
| Page settings: title, description, sharing text and image, indexing, canonical address; a detail page's address | `seo_title`, `seo_description`, `share_title`, `share_description`, `share_image`, `seo_noindex` and `seo_canonical` in each page file, and a detail page's `slug` in its item, each named in the manifest's meta units (sections 5.2, 7.5) | every `src/content/pages/*.json` (the 404's without indexing and canonical); `projects.json`'s `slug`; `Base.astro` |
| Content: every value, any file | The file named in `neudesk.json` | `neudesk.json` |
| CMS: add, edit, publish, unpublish, delete items | A collection marked `items: "neudesk"`, items with `id` and `status` (section 5.4) | `posts.json`, `documents.json` (`projects.json` and `legal-documents.json` are the site's: their words change, their items don't) |
| Assets: the media folder, uploads, replacements | `media` in `neudesk.json`; the site resolves any file in the folder | `src/assets/img/`, `images.ts` |
| A video where a picture goes | `media.video` in `neudesk.json` names the fields; the value an object with `file` and its options (the site guide's `media.md` 11.13) | `hero_image` on the landing page, `components/ui/Media.astro`, `videos.ts`, `scripts/parts/film.ts` |
| Links and buttons: change where they go, in Pages, the CMS, and by clicking them in the visual editor | `links` on the file's entry in `neudesk.json`; `data-nd-link` on each declared link's element in the review build; typed links' pages carry `ref` in the manifest (sections 5.7, 7.2) | the navigation's and the heroes' typed links (`hero_cta.link`); the sections' href links (`hero_secondary_href`, `pricing_href`, `cta_primary.href`, `cta_secondary.href`); `ndLink()` |
| Lists: add, remove and reorder a list's items in Pages and the visual editor, and a collection's order in the CMS (optional) | `lists` on the file's entry in `neudesk.json` (`path`, `min`, `max`, `item`), every item with the same fields and none of them under `fixed` (the pre-check fails a list whose items carry a fixed field: a new item would have it empty), the component rendering every count from `min` to `max`; `order: "file"` on a collection shown in its file's order; `data-nd-kind` `list` and `item` on the list's and items' elements in the review build (section 5.11; Neudesk's site guide, `developers.md` 3.13, 7.4) | The home and landing pages' questions (`faq_items`, 1 to 12, "question"), keyed in `Faq.astro`; their sections, declared in `sections` (section 5.11), moved and removed on the page and added in Pages; the other lists keep their length and order |
| Global Website Settings: robots.txt, llms.txt, icons | `siteFiles` naming each file (section 5.9) | `public/robots.txt`, `public/llms.txt`, `public/favicon.svg`, `public/apple-touch-icon.png` |
| Global Website Settings, Sharing: a share picture for every page (optional) | `shareImages` in `neudesk.json`, `shareImages()` in `astro.config.mjs` and `shareCard()` in the layout (section 5.14) | `share-images.json`, switched off |
| Global Website Settings, Cookies (optional) | `consent` in `neudesk.json`, the one file the banner reads (`12-security-privacy.md`) | `src/content/consent.json` |
| Downloads: PDFs people add and replace (optional) | `downloads` in `neudesk.json`, a folder served as attachments (section 4) | `public/files/`, `documents.json` |
| Global Website Settings, Redirects: add, change, remove and import redirects (optional) | `redirects` in `neudesk.json` naming a redirects file Neudesk owns, and a build step that writes its rules into `_redirects` after the site's own (`@neudesk-app/redirects`; Neudesk's site guide, `developers.md` 13.7) | `src/content/redirects.json`, `redirects()` in `astro.config.mjs`; redirects written by hand in `public/_redirects` Neudesk lists read only |
| Navigation and footer words | Globals in JSON (section 5.3) | `globals/navigation.json`, `globals/footer.json`, `globals/site.json` |
| Localization: regions and their own words | Language rows in the content and a regions file (section 5.6) | Two sample regions: the US at `/`, the UK at `/uk/`, with `en-GB` rows on the home and landing pages |
| Measurement, Page speeds | `/__neudesk/speed.json` in the review build (section 8) | `neudesk speed` (`@neudesk-app/cli`) in the workflow |
| Publish to Staging | `branches.staging` and a staging deploy (section 9.3) | `deploy-staging.yml`, `wrangler.staging.jsonc` |
| Live status of each publish | The deploy job declares `environment: production` with the live address (section 9) | `deploy.yml` |
| Global Website Settings, Repository: Production protection (and the warning in the Publish menu) | The `main` ruleset of `00-setup.md` step 2.4, plus `neudesk/endorsement` from Neudesk's app once connected (section 12, step 9); nobody on its bypass list | The ruleset command in `00-setup.md`; the check is added at connection |

Build all of them, so nothing in Neudesk waits on the site.

## 3. Every word lives in a content file
- **Must:** every word a visitor reads or hears comes from a JSON file under `content.root` (`src/content/`): headings, body, buttons, link labels, alt text, `aria-label` and every accessible name, screen-reader-only text, `title` and `placeholder`, page titles and descriptions, sharing text, structured data's words, form labels, hints and errors, and any word a script writes (scripts read it from the markup or from content).
- **Exceptions are listed, not hidden:** words drawn inside an illustration, and internal pages. List the words a visitor still sees in the manifest's `inCode` (section 7.5); Neudesk shows them read only. Better still, move a coded illustration's words into fields.
- **Content files are JSON.** Words in TS or JS modules can't be changed in Neudesk.
- **Layout in code, content in files:** widths, delays, variants and which component to use are code; text, links, pictures and choices an editor makes are content.
- **No limit on a search title or description in the schema:** a limit there fails the site's build, so it stops the publish of whoever wrote the words in Neudesk. Neudesk shows the length to aim for, and `npx neudesk seo dist` warns. Where the design truly can't take longer words, measure what a page shows: `text.refine(v => shownLength(v) <= 60)` (`@neudesk-app/astro/runtime` 0.4.0), never `.max(60)`, since a value in the review build carries its key in invisible characters.
- `npm run words` fails CI when a component, layout, page or script holds words: text and word attributes in the markup, the markup inside an expression included (`{items.map(i => <li>Words</li>)}`, `{open && <p>Words</p>}`). The code around it, its strings among them, it leaves to review: a word in a string a component shows is still a word in code.

## 4. `neudesk.json`
At the repository's root. Neudesk reads only this file and the files it names. **The example is the file itself:** open `neudesk.json` beside this section; it uses almost every field below, and `README.md` (at the root) says where each entry is met and which check proves it. The smallest one that works:
```json
{
  "$schema": "./site/node_modules/@neudesk-app/cli/neudesk.schema.json",
  "contract": 1,
  "branches": { "production": "main", "staging": "neudesk/staging", "working": "neudesk/" },
  "content": {
    "root": "site/src/content",
    "files": [{ "path": "pages/*.json", "kind": "page" }],
    "globals": [{ "path": "globals/site.json", "fixed": ["lang"] }]
  },
  "media": { "dir": "site/src/assets/img", "reference": "file", "maxMb": 15 },
  "build": { "workflow": ".github/workflows/neudesk-review.yml" }
}
```
A field Neudesk doesn't read (a misspelled one, or one in the wrong place) does nothing: the pre-check and the checker name it, and `$schema` marks it in the editor as you type.

| Field | Must or may | What |
|---|---|---|
| `contract` | must | `1` |
| `branches.production` | must | `main` |
| `branches.staging` | may | Neudesk's own staging branch, under its prefix: `neudesk/staging` |
| `branches.working` | may | Neudesk's branch prefix, `neudesk/` |
| `content.root` | must | The folder content paths are relative to |
| `content.languages` | may | `{ rows, code, source }`, for more than one language (section 5.6) |
| `content.files` | may | `[{ path, kind, fixed, links, lists, sections, queries }]`; `kind` is `page`, `settings` or `global` |
| `content.globals` | may | `[{ path, fixed, links, lists, sections, queries }]` |
| `content.collections` | may | `[{ name, path, id, items, order, fields, links, lists }]` (`links`, `lists` and `fields` paths relative to the item; `fields` names a field's kind: `richtext`, `image`, `date`, `option`, `slug`) |
| `content.linkKinds` | may | A typed link's `kind`, `target` and `kinds` written once by name; an entry of `links` then says `"as": "<name>"` |
| `localization` | may | `regions`, `rules`, `exceptions` (paths), `overrides` (`rows`); the regions file's format is section 5.6's |
| `media` | should | `{ dir, reference, maxMb }`: the pictures folder, `file` (a path inside the folder) or `path` (from the repository's root), the largest upload in MB (at most 15) |
| `locks` | may | `[{ keys, reason, id, delegate, where }]`: keys Neudesk refuses to change; `id` and `delegate: true` let the client hand them to one group of its people, each change signed off by another member; `where` (`{ field, equals }`) covers only the items whose field equals the value, before and after each change (5.10) |
| `downloads` | may | `[{ name, dir, types, maxMb, collection, field }]`: a folder under `public/` the site serves PDFs from as they are, which Neudesk adds checked files to (named by their hash, never over or removing one), and the collection and field that name them (Neudesk's site guide, `developers.md` 11.12). The starter: `documents`, `site/public/files` |
| `consent` | may | `{ file }`: the one JSON file the cookie banner reads, under the content root and named nowhere else, written by Neudesk's cookie manager from the workspace's cookie policy (format 2; format 1: only its words), checked against the banner's rules (Neudesk's site guide, `consent.md` 16; the formats, `consent-2.md` and `consent.md`). The starter: `site/src/content/consent.json`, format 2 |
| `build.workflow` | must | The hand-over workflow's path |
| `siteFiles` | may | `{ robots, llms, favicon, appleTouchIcon }`: the files behind Neudesk's site settings |
| `redirects` | may | `{ path, max }`: a redirects file Neudesk owns the items of, written into the host's redirects by the site's build (Neudesk's site guide, `developers.md` 13.7). The starter: `site/src/content/redirects.json` |
| `shareImages` | may | `{ file, fonts, tokens }`: the share picture design Neudesk writes, its fonts folder and the design tokens its colours may name (section 5.14) |
| `styles` | may | The site's named styles and the fields that take them (section 5.12) |
| `domain` | may | The site's live domain, which Neudesk's Domain page checks from outside |

- Paths are relative to the repository's root, except the patterns under `content`, which are relative to `content.root`. No path starts with `/` or contains `..`.
- In patterns, `*` is any run of characters inside one folder, `**` any number of folders. A folder of one file per item is written `<folder>/*.json`, never `<folder>/`.
- Renaming the workflow file means changing `build.workflow` in the same pull request.

## 5. Content shapes
The contract sets no field names except the page settings convention (5.2). Shape each file for its page.

### 5.1 Keys
- A key names one value: `<file relative to content.root>#<field path>`, dots for nesting, list positions from 0: `pages/home.json#hero_title`, `pages/about.json#awards.2.name`.
- A collection item's key: `<collection>@<id>#<field path>`: `projects@4#title`.
- **A key never changes when its value changes, or between two builds.** Renaming or moving a field, reordering a list, changing an id or a file's path changes keys: do it only when no Neudesk publish is open (`01-workflow.md` section 4), and tell the owner first.
- One value per key: never the same field both beside the language rows and inside the source row.

### 5.2 Pages and page settings
- One file per page, **named after its address:** `/` is `pages/home.json`, `/about/` is `pages/about.json`, `/work/` is `pages/work.json`. Neudesk finds a page's settings by this name when the manifest doesn't say.
- Every page file holds its settings at the top level (or in its source language row): `seo_title`, `seo_description`, `share_title`, `share_description` (text, empty for "same as the title and description") and `share_image` (`{ "file": "<name in media.dir>" }` or `{ "file": null }`), with its description in `share_image_alt`.
- **Indexing and the canonical address,** in every page file but the 404's (never indexed): `seo_noindex` (`true` or `false`; true writes `<meta name="robots" content="noindex">` and leaves the page out of the sitemap, `08-seo.md` section 5) and `seo_canonical` (empty for the page itself, else a site path or an `https://` address). Neudesk's page settings change them only where the manifest names them (its `noindex` and `canonical` slots, 7.5); it never guesses them from a field's name.
- Fields named by section: `hero_title`, `hero_intro`, `about_body`, `services_items`.
- A detail page (a project) keeps its settings in its item (`seo_title`, `seo_description`), its sharing picture is its cover, and its address is its `slug`, named in the manifest's `slug` slot (the route builds the address from it, its last part exactly the value). An address changes in Neudesk with a redirect from the old one, so the site names a redirects file. A slug that must never change is locked (the starter's `legal-documents@*#slug`, 5.10): Neudesk then shows it read only with the lock's reason (Neudesk's site guide, `developers.md` 13.5).
- The 404 page has its own file (`pages/404.json`).

### 5.3 Globals
Site-wide words in JSON globals: `globals/site.json` (the name, the skip link, legal labels, the interactive parts' words in `ui`: a marquee's Pause and Play, a carousel's names and buttons), `globals/navigation.json` (the menu's label, items and links), `globals/footer.json`. Mark structure `fixed` (codes the code compares, icon names); a word the code writes on a page (an email in the footer) is a field like any other, keyed where it shows. Never words in a TS module.

### 5.4 Collections
- **One file of items:** `src/content/<name>.json` holding `{ "items": [ ... ] }`. Use a file, not a folder of files, for anything the owner adds to in Neudesk (a folder takes no new items from Neudesk).
- **Each item has a whole-number `id`,** unique and never reused or renumbered. Neudesk gives a new item the highest id plus one.
- **`items: "neudesk"`** lets the owner add, delete, publish and unpublish items and change their dates, numbers, switches and choices. Without it, Neudesk changes their words only.
- **Every item has `status`:** `"published"` or `"draft"`. The site shows only `"published"` items. Neudesk's Publish sets `"published"`, Unpublish `"draft"`.
- **A new item from Neudesk** has the fields every item has, empty (words `""`, numbers `0`, switches `false`, lists `[]`, a date now) and `status: "draft"`. The schema must accept a draft with empty fields, and the build must never show it (the starter's `posts` schema is a union of a full published item and a loose draft).
- Lock structural fields people mustn't change (`posts@*#type`). A locked field takes no value on a new item either, so lock none that every new item needs, with one exception: a lock on exactly the address of every item (`posts@*#slug`) keeps the addresses the site has and still lets a new item be given its own.
- Name a collection in lowercase letters, digits and `-`.

### 5.5 Rich text, placeholders, line breaks
- Rich text is a value with only the markup the site allows (`<p>`, `<a>`, `<em>`, `<strong>`, lists). Check it in the schema or the loader with `richProblem(value, { downloads: ["/files/"] })` (`@neudesk-app/astro/runtime`; `downloads` names the addresses of the site's downloads folders, so a text may link to a PDF). Key its element with kind `rich`.
- Placeholders in braces stay in the value and the component fills them: `"{count} projects"`.
- A line break is `\n` in the value; the component renders it.

### 5.6 More than one language
The starter has two regions; ask in phase 1 which the owner wants, and take the second out if there is one language (`regions.json` with one entry, no other rows). Every page file and item that differs by language holds a `translations` list of rows, each naming its language (`languages_code`). The source row holds every word field; another language's row holds only the fields that differ. Structure (ids, slugs, files, links) stays beside the rows, never inside. `neudesk.json`: `"languages": { "rows": "translations", "code": "languages_code", "source": "en-US" }`. Each region's pages are built under its prefix (`/` for the source, `/uk/` for the UK), with the same keys.

The regions themselves go in one JSON file the build reads and `neudesk.json` names (`"localization": { "regions": "site/src/config/regions.json", "overrides": "rows" }`), in this format:
```json
{
  "regions": [
    { "code": "us", "prefix": "/", "language": "en-US" },
    { "code": "uk", "prefix": "/uk/", "language": "en-GB", "follows": "us" }
  ]
}
```
`regions` in order, the source first. `code`: 2 to 8 lowercase letters (`uk`, `emea`), the manifest's `region` for the region's pages; `prefix`: `/` for the source, `/<code>/` for the others; `language`: the `languages_code` of the region's rows (the source's is `content.languages.source`); `follows`: for every region but the source, the region whose words it takes where its row has none. The names visitors read stay in a content file (`globals/site.json`), never here. The layout writes each page's `<html lang>`, its `hreflang` links (and `x-default`) and its manifest `region` from this file. Neudesk checks the file is there and reads as JSON, and makes a new workspace's regions from the language rows (Neudesk's site guide, `developers.md` 10.1 and 10.2), so keep the rows and the file the same. A site written in one language skips all of this: Neudesk then makes one region, named from `en-US`; if the site's language is another, rename that region in Neudesk, or use rows from the start with the right source.

### 5.7 Links and buttons
- **A link Neudesk may change is declared** in `links` on its file's, global's or collection's entry, and kept out of `fixed`. Undeclared links stay read only. A path in both stays read only.
- **`href` form:** the value is a string: a site path (`/contact/`, optionally `#section`), a document the site serves (`/files/report.pdf`), an `https://` address, `mailto:` or `tel:`. `{ "path": "hero_secondary_href", "form": "href" }`. Neudesk offers every one of them on every such link, so the schema takes them all with one type (`href` in `schema.ts`; a typed link's outside kinds take `https`, `mailto:` and `tel:`): a narrower one fails the build of whoever chose an email.
- **`typed` form:** the value is an object the site's code resolves: `{ "type": "page", "to": "work" }`. `kind` names the field holding the link's kind, `target` the field holding where it goes; `kinds` maps each kind to what it points at: `page` (a manifest page's `ref`), `collection:<name>` (an item's id), `url` (an outside address, email or phone). Neudesk writes only the kind and the target; the object's other fields (a label, an icon) stay as they are.
- **A kind with a field of its own:** when each kind keeps its target in its own field (`{ "type": "page", "page": "contact" }`, `{ "type": "external", "url": "https://..." }`), declare the kind as an object: `"page": { "to": "page", "field": "page", "clears": ["anchor"] }`, `"project": { "to": "collection:projects", "field": "project", "by": "slug" }`, `"external": { "to": "url", "field": "url" }`. `field` is where its target is (`target` is then needed only by kinds without one); `by` the item field a collection kind's target names when it isn't the item's `id`; `clears` fields that go with the target and are taken out when the link changes. The starter's navigation uses the simpler shape (one `target` field, `to`, for every kind), its footer a field for each kind; both read the same.
- **A target of `null`** reads as not set yet and can be given one. A link of a kind the site didn't declare stays read only.
- **Every page a typed link may reach carries `ref` in the manifest,** the same `ref` on each language's version of the page (the starter: `ref="home"`, `ref="work"` on `<Base>`), and the site resolves a link by `ref` or id, never from words a person changes (`hrefOf` in `content.ts`). The pre-check fails a typed link to a page without one.
- **In the review build, each declared link's element carries `data-nd-link`** with the key of the link's field (section 7.2), so the owner can click it in Neudesk's editor and change where it goes.
- The schema refuses a kind the code doesn't resolve.
- Neudesk checks a changed link when it is saved and when it is published: a page only from the production build's manifest; `https://` only, never `javascript:` or `data:`; no IP addresses.

### 5.8 Pictures
- Every picture content names is in `media.dir` (`src/assets/img/`), at any depth, named in content by its path inside that folder: `"cover": "projects/harbour.webp"`.
- **The site resolves any file name in the folder,** not a fixed list (`images.ts` globs the folder), so a picture Neudesk adds works with no code change.
- **Videos** (MP4, WebM) live in the same folder and resolve the same way (`videos.ts`). A field `media.video` names renders through `Media.astro`, a picture or a video by the file's extension; its value is `{ "file", "autoplay", "muted", "loop", "fade", "controls", "inline", "poster", "start", "end", "fit", "focus" }`, each option written with its default, as Neudesk changes only the options a value holds. It plays by itself only muted and inline, never under reduced motion (the poster shows, with Play), and without the browser's controls it has a button of its own: Pause where it plays by itself (WCAG 2.2.2), Play where it doesn't, so a video is never a picture nobody can start. A `fade` above 0 is a seamless loop: a second copy crossfading at the seam (`film.ts`). A loop with a `start` or an `end` is `film.ts`'s too, never the `loop` attribute: the browser goes back to 0, and stops at an `end`.
- **Alt text in a field beside the picture:** `cover` and `cover_alt`. For a picture held as an object (`"hero_image": { "file": "..." }`), `hero_image_alt` beside it, or the object's own `alt`. A picture that is decoration has an empty alt and no field; every other picture has one.
- Neudesk adds pictures as `<name>-<8 characters of its hash>.<ext>` in the folder the owner chose, only of kinds the folder already holds (WebP, PNG, JPEG, AVIF, GIF, SVG), at most `maxMb`. A replacement adds the new file and changes every field that named the old one; the old file stays. Never rename or delete a file content names.
- Existing pictures keep their names.

### 5.9 robots.txt, llms.txt and icons
Name the plain files in `siteFiles` and Neudesk's Global Website Settings write them whole (robots.txt from guided choices, llms.txt as text, the favicon and Apple touch icon as files of the same type). Keep nothing else in those files, and keep the names the layout links. A file the build generates stays the site's (leave it out of `siteFiles`).

### 5.10 Fixed and locks
- `fixed` (on a file's or global's entry): field paths Neudesk never changes, `*` for any field or position; a path covers everything under it. For ids, codes, icon names, image slot names, anything a component switches on, link targets the site keeps in code.
- `locks`: `{ "keys": "<pattern>", "reason": "<why>" }` for keys that change only through another process (a slug, legal text). `*` matches any part of a key; a picture or a site file is named by its path from the repository's root. Absolute by default. `"id": "<lowercase-id>", "delegate": true` makes one delegated: the client's workspace gives it to one group (its Legal team), whose members change those values and lists in Neudesk, each change signed off by another member before production; links, addresses and redirects under it stay locked (guide 3.8). Keep addresses and link keys absolutely locked (`legal@*#slug`), and lock the address and the status of anything a contract cites: a lock holds its keys' values, so an item is never deleted while its whole, its address, its link key or its status is absolutely locked, and never unpublished while its status is; a lock on another field (`posts@*#type`) keeps that field only (guide 3.8), and Neudesk shows it read only with the reason. `"where": { "field": "type", "equals": "release" }` locks only the items whose field equals the value (announcements a feed publishes as issued), before and after each change; lock that field too (`news@*#type`), and give the lock an `id` to name the read-only list Neudesk shows them in (guide 3.8, 14.4). A locked key (or one under `fixed`) shows read only with the reason wherever Neudesk offers it: a page's settings (an address also when a lock holds the redirects it needs), a picture's field and its alt text. A lock added later also holds the changes already waiting in Neudesk: they're left out of the next publish with its reason. A lock on a declared list's items keeps each of them at its place; one on every item (`legal_links.*`) keeps the whole list as it is (developers.md 3.8).
- Propose both to the owner with reasons; never decide them alone.

### 5.11 Lists, and a page's sections
- **A list people may lengthen, shorten and reorder in Neudesk is declared** in `lists` on its file's entry: `{ "path": "faq_items", "min": 1, "max": 12, "item": "question" }`. Undeclared lists keep the length and order the site gives them; Neudesk changes the words inside their items only.
- **Every item of a declared list has the same fields,** none of them under `fixed`: a new item takes every item's fields, empty, and nobody can set a fixed field in Neudesk. Neudesk's checker and the pre-check say when a declared list's items differ, and fail one whose items carry a fixed field. Design a list's items alike from the start if people will add to it.
- The schema accepts an item with empty words (the starter's `faq_items`: `question` and `answer` may be `""`), the component leaves such an item out and keeps the others' keys at their places, and it renders any count from `min` to `max` without breaking its layout.
- A list in one file of a pattern goes on an entry of its own for that file, before the pattern's, carrying the pattern's `fixed` and `links` too (the starter's `pages/home.json` and `pages/landing.json`, then `pages/*.json`): the first entry that matches a file is its entry.
- **A list inside a collection's items** is declared the same way, in `lists` on the collection's entry, its path from the item (`gallery`), so people add and remove its entries in the CMS item.
- In the review build the list's element carries `nd(listKey, "list")` and each item's ``nd(`${listKey}.${i}`, "item")`` (7.2).
- **A page's `sections` is declared in `sections`, not `lists`:** its items are sections, each with fields of its own, so they differ, and each carries its section's name (and variant) under `fixed`, which a plain list may not. On the page file's own entry: `{ "path": "sections", "key": "section", "item": "section", "min": 1, "max": 9, "once": true, "allowed": [...], "hidden": [...], "default": "...", "catalog": { "<section>": { "label", "description", "sample" } } }`, with `sections.*.section` and `sections.*.variant` under `fixed` (the starter's `pages/home.json` and `pages/landing.json`). `allowed` are the sections people may add in Neudesk, `hidden` the ones only developers add, `once` keeps each section to one place (its fields are named after it), and each allowed section's `sample` is the new item whole, in the site's sample words. Then people move and remove sections on the page, and add them in Pages; the schema accepts every sample and every order and count from `min` to `max`; in the review build the list carries `nd(listKey, "list")` and each section ``nd(`${listKey}.${i}`, "item")`` (`Sections.astro`). Undeclared, the order of the sections stays the site's and Neudesk changes only the words inside each (Neudesk's site guide, `links-and-lists.md` 3.13 and 3.14).

### 5.12 Style variants and what a list shows
- **A button's look is a named style chosen in content** (`style`: `"style-1"` or `"style-2"`), and `neudesk.json` names the styles and the fields that take them in `styles`: `{ "button": { "label": "Button", "values": ["style-1", "style-2"], "names": "pages/system.json#button_names", "fields": ["pages/*.json#*.style", "pages/*.json#*_style"] } }`. `fields` are key patterns (`*` any run of characters); `names` is the object that names each style in words. Neudesk's Content panel offers each such field's styles by those names, for this page or every page with the same field, and refuses any other value. Never put a colour or a class in content: the component draws each named style from tokens. In the review build the element a style changes carries `ndStyle(styleKey)` (`Action.astro`).
- **What a section shows from a collection is a query in content,** never `slice(0, 3)` in code: the home page's `journal_query` (`{ "sort": "newest", "count": 3, "filter": { "type": "" }, "featured": "" }`), declared on the page's entry in `queries`: `{ "path": "journal_query", "collection": "posts", "label": "Latest posts", "sorts": ["newest", "oldest", "title"], "count": { "min": 1, "max": 6 }, "filters": { "type": ["article", "release"] }, "featured": true }`. Write every part the entry declares; `""` is every item for a filter and none for `featured`. The loader applies it with `queryOf` from `@neudesk-app/astro/runtime` over the published items, the schema checks it at build, and in the review build the list carries `ndQuery(queryKey)` (`Journal.astro`). Neudesk checks every part when it's saved and again when it's published (Neudesk's site guide, `links-and-lists.md` 3.15 and 3.16).

### 5.13 A page or a section taken off the site
- **A page's file carries `"hidden": false`** (each page that may come off the site; never the home page), and a section item that may hide carries `hidden` too. The schema accepts both (`hidden: z.boolean().optional()`). Neudesk sets a page's `hidden` in one publish with the site's links to it pointed elsewhere and, when asked, a temporary redirect; a section's is set in its content file for now.
- **Every build but the review build leaves it out:** skip `isHidden(entry)` pages in `getStaticPaths`, the navigation, the footer and every list, leave `saysHidden(entry)` pages out of the sitemap (in both builds), and render sections through `visibleSections()` (all from `@neudesk-app/astro/runtime`; the starter's `pageOff`, `pageSaysOff` and `regionsOf` in `src/lib/content.ts`). A link the code makes to a page ("All work", a project's way back) comes from `linkTo(ref, region)`, which is null while the page is off: Neudesk moves the links held in content, never one written in a component.
- **The review build keeps it, marked,** so Neudesk can show it and put it back: `ndHidden(entry)` on a hidden page's `<html>` (`Base.astro`), on a hidden section's element (`Sections.astro`) and on each menu or footer entry (`Nav.astro`, `Footer.astro`) and each link of the code's own (`ndHidden(linkTo(...))`) that leads to a hidden page. A page at a fixed address (not from `getStaticPaths`) says it on its `<html>` with `ndHiddenPage(entry)`, which also takes the page out of the production build. `neudesk compare` takes out exactly what is marked; without the marks, `check:builds` fails the moment a page is hidden (Neudesk's site guide, `publishing.md` 6.9).

### 5.14 Marks and share images the starter already has
- **The cookie banner's words outside a field** carry `ndConsent()` and anything Neudesk's still canvas must not show (the banner itself) carries `ndOverlay()`, review build only (Neudesk's site guide, `review-build.md` 7.3 and 7.4).
- **Share images:** a picture for each page when its address is shared. The page's own comes first: `share_image` beside the page's other settings, with its description in `share_image_alt`, both chosen in Neudesk's page settings and named in the manifest's `share_image` and `share_image_alt` slots. Cards aren't available in Neudesk yet: once they are, a page without one gets a card drawn at the site's own build by `shareImages()` and `shareCard()` (`@neudesk-app/share-images/astro`, after `neudesk()`), from the design made in Neudesk's Share Image Configurator and saved in the site's repository. The starter has all of it, with the cards switched off. The rules, and drawing cards of the site's own: Neudesk's site guide, `share-images.md`.

## 6. The schema checks content at build
- Every content file has a Zod schema in `src/lib/schema.ts`, and its loader parses with it. A missing field, a number where text belongs, an unknown link kind or a bad path fails `npm run build`, so it fails CI on Neudesk's pull request too and never reaches production.
- Loaders return what the schema parsed, never a cast (`as unknown as`).
- **Check:** change a text field to a number on a scratch branch: the build fails naming the file and field.

## 7. The review build
### 7.1 Two builds from one source
The production build is what visitors get. The review build is the same build with these differences, handed only to Neudesk:
1. **Must:** `frame-ancestors` is exactly Neudesk's app origin, `https://next.neudesk.app` (production says `'none'`). One origin, no wildcard.
2. **Should:** every element that shows a value carries `data-nd-key` and `data-nd-kind`; the build writes `/__neudesk/manifest.json`, page pictures and lab speeds.
3. **May:** review-only fonts.
4. A hidden page or section is kept, marked `data-nd-hidden`, where production leaves it out (5.13); a share picture's tags are written, its file isn't (5.14).

Everything else (markup, styles, scripts, pages, other headers) is identical. `npm run build:review` makes it (`NEUDESK_REVIEW=1`, `FRAME_ANCESTORS` from `NEUDESK_ORIGIN`).

### 7.2 Keys on elements
`nd(key, kind)` from `@neudesk-app/astro/runtime` returns the two attributes only in the review build, nothing otherwise:
```astro
<h1 {...nd(k.hero_title)}>{h.hero_title}</h1>
<div {...nd(p.key("body"), "rich")} set:html={p.data.body} />
<Image src={image(p.data.cover)} alt={p.data.cover_alt} {...nd(p.key("cover"), "image")} />
<a href={hrefOf(it.link)} {...ndLink(navigation.key(`items.${i}.link`))} {...nd(navigation.key(`items.${i}.label`), "link")}>{it.label}</a>
```
- **Links and buttons:** the element that is the link (the `<a>`, or a `<button>` that goes somewhere) also carries `ndLink(key)`: the key of the link's own field (`globals/navigation.json#items.0.link`, a typed link's object; `pages/home.json#hero_secondary_href`, a string), beside the `data-nd-key` of its words. Neudesk's editor opens its link card from it and draws a link draft on its `href`. Put it on the links `neudesk.json` declares; on a link it doesn't declare it shows read only ("This link is set in the site's code"), which suits a link people should see but not change. Never on a link whose target the code works out from something else (a language switcher).
- Kinds: `text`, `rich`, `link` (a link's label), `image`, `alt`, `form` (a form's words), `illus` (words in a coded illustration), `list` and `item` (a list declared in `lists` and each of its items: `nd(listKey, "list")`, ``nd(`${listKey}.${i}`, "item")``).
- **Pictures:** key the `<img>` or `<picture>` with the picture field's key and kind `image` when its alt is the paired `<field>_alt`; key an object field itself (`pages/about.json#hero_image`).
- **Nested elements are fine** (a heading and the span inside it that animates): Neudesk draws on the innermost.
- **A list drawn twice** (a marquee's second copy): keys go on the first copy only. The second is `aria-hidden="true"` and shows each value through `unmarked(value)`.
- **Words the page shows in a form of its own** (a formatted date, `{n} min read`, capitals written in code) can't be typed over on the page, only changed in the Content panel: Neudesk puts a caret only in an element that reads as the stored value. Write capitals with CSS `text-transform`. A clock or a counter takes no key.
- **Never key a value the code compares** (a category, a status, a choice). Code that reads a value's letters reads the plain value.
- **An element that shows two values at once, or a value only in an attribute of an element that holds others** (a `nav`'s `aria-label`), gets no key: list the value in the page's manifest `units` as `{ key, kind }` with no `slot` (the starter's `Base.astro` does this for the menu's label).
- The same key on every language's page: the page's region says which row.
- **The package keys what is left.** With `@neudesk-app/astro` in `astro.config.mjs`, the review build also keys, on its own, each content value an element shows as it is and that no `nd()` marked, and lists the values it finds only in attributes. Code that changes a value before showing it (a template filled with numbers, initials) reads `unmarked(value)` from the runtime, so the result carries no key it doesn't show. It leaves out a field whose name reads as a code (`category`, `level`, `email`) and names each one a page shows in the build's log: if people should change those words, name the field in `neudesk({ words: ["category"] })`. It keys what the site **imports** (`import home from "../content/pages/home.json"`), so never read content with Astro's `getEntry()` or `getCollection()`.
- Components never build keys: the loader gives them (`key.hero_title`, `key("title")`).

### 7.3 Neudesk's layer
Neudesk adds one script to each page it serves from the review build (`/__nd/layer.js`, from its own host). Never put the site's own files under `/__nd/` or `/__neudesk/` except the manifest, pictures and speeds. The review build's CSP must allow `'self'` for scripts, styles, fonts, images and connections (the starter's does); never rely on `'strict-dynamic'` or nonces alone. If the site ever sends `X-Frame-Options`, leave it out of the review build.

### 7.3a States (Neudesk's site guide 7.10)
Neudesk's Editor holds every menu, fold, dialog, popover and tab row on its still canvas and shows each at the option chosen in its top bar; a click there never presses the page's buttons. It finds those by their ARIA and native elements (the header, accordion, tabs, dialog and popover already are). What it can't find is declared in the review build only with `ndState(name, options, { kind })` from `@neudesk-app/astro/runtime`: the carousel (`s1` to `sN`) and the contact form (`ready`, `sent`). Each answers Neudesk's `nd:state` event by showing the option and saying so in `data-nd-state-now`; it never sends, stores or opens anything modal. The site's script answers with `onState` and `nowState` from `@neudesk-app/astro/parts`. A part with no button that belongs to one width says so with `data-nd-state-at`; each tab has the `aria-controls` of its panel. On its still canvas Neudesk sets `data-nd-static` on the page's root: a script may read it there to hold a clock or a loop still, never set it, and never stop because the page is in a frame (Preview is one too, and there the page plays).

### 7.4 Static files only
Neudesk serves the review build as static files (`_headers`, `_redirects`, trailing slashes, `404.html`), `GET` and `HEAD` only. A form's POST or an API call gets a 404 there (a `POST` under `/api/` a 403, from Neudesk's firewall): every page must still work, a form shows its own failure state, and a record sent and forgotten (the consent log) ignores the answer.

### 7.5 The manifest
`/__neudesk/manifest.json`, written by `@neudesk-app/astro` in the review build only. Each page's layout writes its entry (review build only; `ndPage()` from the runtime makes one) and the integration collects them, adding the values with no element of their own and the words in code it finds:
```json
{
  "contract": 1,
  "commit": "<full commit id>",
  "packages": { "@neudesk-app/astro": "0.6.0", "@neudesk-app/cli": "0.6.0" },
  "pages": [
    {
      "path": "/",
      "region": "us",
      "title": "Sample Name | Designer",
      "ref": "home",
      "units": [
        { "key": "pages/home.json#seo_title", "kind": "meta", "slot": "title" },
        { "key": "pages/home.json#seo_description", "kind": "meta", "slot": "description" },
        { "key": "pages/home.json#share_title", "kind": "meta", "slot": "share_title" },
        { "key": "pages/home.json#share_description", "kind": "meta", "slot": "share_description" },
        { "key": "pages/home.json#share_image", "kind": "meta", "slot": "share_image" },
        { "key": "pages/home.json#seo_noindex", "kind": "meta", "slot": "noindex" },
        { "key": "pages/home.json#seo_canonical", "kind": "meta", "slot": "canonical" },
        { "key": "globals/navigation.json#label", "kind": "text" }
      ],
      "picture": "/__neudesk/pictures/us/index.jpg"
    }
  ]
}
```
- `packages`: the `@neudesk-app/*` packages the site installs, each with its version (the package writes it).
- `pages`: every page, **in the site's own order** (home first, then as the navigation orders them, detail pages after their listing, the 404 page last). The route table sets it (`routes` in `src/lib/content.ts`, which the sitemap reads too).
- `region`: the workspace's region code (`us` for a one-language site; the page's region in a multi-language one).
- `ref`: on every page a typed link may reach.
- `units`: the page's settings keys as `kind: "meta"` with their `slot` (`title`, `description`, `share_title`, `share_description`, `share_image`, `share_image_alt`; and `hidden`, `noindex`, `canonical` and a detail page's `slug`, named only for a page that has the field: Neudesk never falls back to a field's name for these four, so a page that names none shows them read only), and values shown with no element of their own (no slot).
- `inCode`: words a visitor sees that no content field holds.
- `picture`: where the page's picture is (section 8).

### 7.6 Production never changes, and the Editor works
`npm run check:builds` (`neudesk compare`, in CI) proves the first: production holds none of Neudesk's marks, no `/__neudesk/` folder, and `frame-ancestors 'none'`; and the review build, with its keys, manifest, hidden parts and frame-ancestors taken out, equals production byte for byte. `npx neudesk doctor dist-review` finds what a person couldn't edit well: it opens every page in a browser with the Editor's own functions and names each value nobody could select, section with no name, list with no bars and state that doesn't move, by page and key. Run it after building a page, and before connecting. If a page shows the build's date or time, build both with the same fixed clock.

## 8. The hand-over workflow
`.github/workflows/neudesk-review.yml` (named in `build.workflow`). On every push to `main` and `neudesk/**` (never `neudesk/nue/**` or `neudesk/update-*`), and on Neudesk's `neudesk-build` event (`repository_dispatch`, sent once the repository is connected and Neudesk has no build of it yet). Until the repository is connected, the hand-over step says so and passes, sending nothing:
1. `npm ci`, `npm run build:review`, `npm run check:neudesk` (every key resolves).
2. **Page pictures** (optional): `npx neudesk pictures dist-review` opens each manifest page at 1440 x 900 with reduced motion and saves its top as a 720 x 450 JPEG where the manifest's `picture` says. It presses the cookie banner's Reject on the first page that shows it, so no picture shows the banner. It may fail without stopping the hand-over.
3. **Page speeds** (optional, `main` only): `npx neudesk speed dist-review <pages>` runs Lighthouse on the pages the workflow names (the first four), phone and desktop, and writes `/__neudesk/speed.json` (version 1: the tool, when, and per page and device the performance score and `fcp`, `lcp`, `tbt`, `si`, `cls`). Neudesk shows them as a lab test of that build. It may fail without stopping the hand-over.
4. **The hand-over:** `npx neudesk handover dist-review` sends the file list with each file's SHA-256, then only the files Neudesk lacks, then finishes. Each request carries a GitHub Actions OIDC token whose audience is Neudesk's app (`NEUDESK_ORIGIN` in the workflow: `https://next.neudesk.app` for a customer's site). Neudesk checks the token's repository, workflow file and commit. **No secret is stored anywhere.** If the site's workspace is closing or deleted, Neudesk answers 410 and the script says so and exits 0, so CI keeps passing; any other refusal fails the job.

Rules:
- `permissions: contents: read` and `id-token: write`, nothing more.
- The hand-over runs in this file: never in a reusable workflow (the token would name the other file), never on `pull_request`, never from a fork.
- Limits: a build at most 250 MB and 20,000 files, a file at most 25 MB (`npm run check:handover` checks them locally). Requests: 600 a minute per repository; past it Neudesk answers 429 with `Retry-After`, and the script waits that long and tries once more.
- `main`'s build is what Neudesk shows; `neudesk/staging`'s latest build is the editor's Staging view; any other branch's build is kept as a version. Which is which is decided by the branch GitHub's token names and the `neudesk.json` Neudesk read from `main`, never a branch's own. Neudesk refuses builds of `neudesk/nue/**` (section 1 point 8), so the trigger leaves them out. A workflow that only checks code may run on them, with no secret and no deploy; `deploy.yml` runs on `main` only, so they're never deployed.

## 9. Deploying and going live
### 9.1 Production
A merge into `main` deploys the live site, through the site's own deploy, on the owner's Cloudflare. Neudesk never deploys and never holds a hosting credential. The deploy job declares its environment with the live address:
```yaml
jobs:
  deploy:
    environment:
      name: production
      url: ${{ vars.LIVE_URL }}
```
GitHub then records a deployment on the commit, with its status and address, and tells Neudesk.

### 9.2 A private repository on GitHub Free
GitHub doesn't record environments there. Drop the `environment` key and report the deployment from the job (needs `permissions: deployments: write`; `gh` and `jq` are on GitHub's runners). Not yet proven on a live repository: check the deployments call of `00-setup.md` step 9 after the first run.
```yaml
permissions:
  contents: read
  deployments: write
# ...
      - name: Record the deployment
        id: deployment
        env:
          GH_TOKEN: ${{ github.token }}
        run: |
          id=$(jq -n --arg ref "$GITHUB_SHA" '{ref: $ref, environment: "production", auto_merge: false, required_contexts: [], production_environment: true}' \
            | gh api "repos/$GITHUB_REPOSITORY/deployments" --input - --jq .id)
          echo "id=$id" >> "$GITHUB_OUTPUT"
      # ... the build and wrangler deploy steps ...
      - name: Report the deployment
        if: always() && steps.deployment.outputs.id
        env:
          GH_TOKEN: ${{ github.token }}
        run: gh api "repos/$GITHUB_REPOSITORY/deployments/${{ steps.deployment.outputs.id }}/statuses" -f state=${{ job.status == 'success' && 'success' || 'failure' }} -f environment_url="${{ vars.LIVE_URL }}"
```

On a private repository on GitHub Free there are no branch rules either: Neudesk's Production protection says "can't enforce", a warning (Neudesk still refuses to merge without sign-off, GitHub doesn't). A paid GitHub plan, or a public repository, lets GitHub enforce it.

### 9.3 Staging (optional, recommended once connected)
Publish to Staging puts the owner's drafts on a second, private address while production stays as it is. Neudesk writes the branch `neudesk/staging` (production plus the drafts sent to staging plus `.neudesk/staging.json`); the site deploys it. The starter has all of it:
1. `wrangler.staging.jsonc`: the production Worker's configuration, its name ending `-staging`, with the gate's own database.
2. `.github/workflows/deploy-staging.yml`: runs on a push to `neudesk/staging`, builds the site as production is, never indexed, puts it behind Cloudflare Access and Neudesk's staging password, and declares `environment: staging`.
3. The repository variable `STAGING_URL` (the staging address), and in GitHub's Settings, Environments, `staging`: deployment branches limited to `neudesk/staging`.
4. **The gate:** Cloudflare Access on the staging address (the owner's email, and Novensum's), then the password Neudesk makes (`stagingGate` in `@neudesk-app/worker`); until there is one, staging answers 403.
5. Forms on staging send to a test destination or nowhere, never the live one.

## 10. Headers, privacy and forms (what Neudesk asks)
- The site sets its own headers in both builds (`@neudesk-app/headers`, in `astro.config.mjs`); `frame-ancestors` is the only difference. Never loosen a header for Neudesk (`12-security-privacy.md`).
- No tracker, and no storage that isn't strictly necessary, before consent; the review build loads no trackers at all.
- Form submissions go to the owner's own systems, never to Neudesk. A form's words are content, keyed with kind `form`.

## 11. What must never be done
- Push to `main` outside a pull request, or push to, rebase, update or delete a `neudesk/` branch.
- Deploy a branch under `neudesk/nue/`, or give its CI a secret (section 1 point 8).
- Put Neudesk's app on a ruleset's bypass list, or turn off a required check so a publish merges.
- Make `neudesk/endorsement` a required check before any job that pushes straight to production (a release feed) pushes with its own GitHub App token or deploy key as the ruleset's only bypass actor (the guide's `developers.md` 2.10 and 6.5: Neudesk sets it on every production publish and every other pull request into production always), or a check that never runs on Neudesk's pull requests. `neudesk/schedule` may be required: Neudesk sets it, always success, on every pull request into production.
- Add Neudesk's script, `data-nd-` attributes, the manifest or Neudesk's origin to the production build.
- Name any origin but `https://next.neudesk.app` in the review build's `frame-ancestors`, or a wildcard.
- Store any Neudesk secret: the hand-over needs none.
- Put words in templates, components, scripts or TS modules.
- Resolve a link's target from words a person changes.
- Generate content files in the build and commit them; reformat content files or rename fields while a publish is open.
- Rename a content file, a collection or a media folder without telling the workspace's admin first: it takes it out of the parts of the site the workspace gives to its groups (`developers.md` 3.4).
- Send form submissions to Neudesk; load a tracker before consent.
- Run the hand-over in a reusable workflow, on `pull_request`, or from a fork; commit build output.

## 12. Connecting (phase 5)
In order; each step's check before the next.
1. **Novensum says Neudesk's production is open for connections** and the owner's workspace exists. Until then, everything below waits; the site keeps building and deploying on its own.
2. **Before connecting:** `npm run verify` passes on `main`, and the production deploy records its deployment (`00-setup.md` step 9).
3. **Install Neudesk's GitHub App** (the owner, on GitHub): in Neudesk, Global Website Settings, Repository, **Connect GitHub**. GitHub opens Neudesk's app, **Neudesk Manager** (production's; "Neudesk staging" is Novensum's own and never goes on a client's repository): choose the account, then **Only select repositories** and this one repository, then install. GitHub returns to Neudesk, which reads the site at once. If the App is already installed on that account for another project's repository (a second project in the same workspace), add this repository to that installation instead; back in Neudesk, choose this repository from the list it shows. One repository connects to one project. The app asks for Contents and Pull requests (read and write), Commit statuses (read and write), Deployments (read) and Metadata (read), never Administration, Workflows, Secrets or Actions.
4. **The checker:** Global Website Settings, Repository, **Check again**. Every check it runs passes; those it can't run yet say "Not checked yet". Fix anything it reports before going on.
5. **The first build:** nothing to set or run. Once connected, Neudesk asks GitHub to run the review workflow (`neudesk-build`); within a few minutes the run is green and Neudesk shows the build: Pages lists every page with its picture, the visual editor shows the site.
6. **Staging** (optional): section 9.3, then the staging protection in Neudesk's Settings, Publishing.
7. **A test publish**, with the owner:
   1. In Neudesk, change one word on the page and one page description. Each is a draft at once.
   2. Publish to Staging (if set up): `neudesk/staging` moves to one new commit changing only those characters; the staging deploy runs; Neudesk marks it live.
   3. Publish to Production: a branch `neudesk/p<number>`, one commit, a pull request listing each change before and after. CI runs and is green.
   4. Neudesk merges it once GitHub allows; the Deploy workflow runs; the deployment is recorded; Neudesk marks the publish live with the address.
   5. Put it back: a new publish restoring the old words goes through the same steps.
   6. The refusals: change the same word on GitHub before publishing (Neudesk leaves the change out, with its reason); push a commit to a publish's branch (Neudesk refuses to merge).
8. **Record it** in `docs/project/progress.md`: each step, its pull request, its result. The gate passes when the checker passes and the test publish went live and came back.
9. **Make GitHub enforce Neudesk's sign-off** (the owner, on GitHub; Neudesk's site guide, `developers.md` 2.10): in the `main` ruleset (`00-setup.md` step 2.4), **Require status checks to pass** holds the site's own check ("Build and code checks"); add `neudesk/endorsement` with **Neudesk Manager** as its only source. The starter has no job that pushes straight to `main`, so the bypass list stays empty. Then in Neudesk, Global Website Settings, Repository, **Check again** on Production protection, and answer "Who can skip these rules?" with **Nobody** after looking at the bypass list on GitHub. Every finding passes.
