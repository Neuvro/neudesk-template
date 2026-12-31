# 05. Components

Every piece of UI is a component, built once with all its states, used everywhere. A new pattern becomes a component (in Figma first, then in code) before it is used on a page.

## 1. Three levels
| Level | What | Where (code) | Examples |
|---|---|---|---|
| **Atoms** | The smallest usable parts, one Figma component each | `src/components/ui/` | Button, TextLink (the starter's is the `link` class in `global.css`), IconButton, Tag, Icon, Field, Checkbox, Image frame, Eyebrow, Title (two-tone heading) |
| **Sections** | A page section built from atoms, one per Figma section component | `src/components/sections/` | The starter's Hero, Logos, Features, Work, Testimonials, Pricing, FAQ and Call to action (section 4); About, Quote, Contact |
| **Site** | The frame every page shares | `src/components/site/` | Nav, Footer, Cookie settings, Skip link |

Pages (`src/pages/`) only arrange sections and pass them their content. A page holds no styling of its own beyond layout.

## 2. Rules for every component
1. **Named as in Figma,** with a header comment giving the Figma component's name and node id.
2. **Props named after the Figma component's properties** (`variant`, `size`, `icon`, `tone`), with the same values. A Figma variant is a prop value, never a separate component.
3. **Words only through props,** from the page's loader. A component holds no words, no default label, no fallback text. It also takes each value's Neudesk key and puts `nd(key, kind)` on the element showing it (`03-neudesk.md` section 7.2).
4. **Values only from tokens:** Tailwind classes of the closed theme, or `var(--token)` in its CSS. No literal colour, size, radius, shadow, duration or ease.
5. **Every state, designed and built:**
   | State | Required for |
   |---|---|
   | Default | everything |
   | Hover | everything usable with a pointer, visible on the surface it sits on |
   | Focus visible | everything reachable by keyboard: a 2px ring with offset, never removed |
   | Pressed (active) | buttons, links that act, cards that are links |
   | Disabled | controls that can be unavailable (and say why nearby) |
   | Loading, done, error | anything that sends or loads |
   | Empty | lists and grids that can have no items |
   | Selected, current | tabs, filters, the nav's current page |
   And each change between states animates (`07-motion.md`).
6. **Accessible by construction:** the right element (`<button>` acts, `<a>` goes somewhere), an accessible name that contains the visible words, roles and states (`aria-expanded`, `aria-selected`, `aria-current`) on disclosures, tabs and navigation, touch targets at least 40 x 40 (24 x 24 is WCAG's floor), decorative parts `aria-hidden`.
7. **Survives real content:** longer and shorter words, a missing picture, one item and many, the longest translation if there are languages.
8. **Self-contained behaviour:** a component's script mounts on its own root (found by a data attribute), keeps its state inside, and cleans up. No `#id` lookups, no state shared between instances.
9. **Repeated class sets become a component,** not `@apply` and not copy-paste.
10. **One primary action per view:** the primary button style (the starter's Button style 1) appears once in a viewport; other actions are secondary buttons (style 2) or text links.

## 3. An atom, as a pattern
The starter's Button (`src/components/ui/Button.astro`): one component in two named styles, chosen in content by each button's `style` field (`"style-1"` or `"style-2"`, `BUTTON_STYLES` in `schema.ts`), never two components:
```astro
---
// Button (Figma: Components / Button), in one of its two named styles, chosen in content (`style`).
import type { HTMLAttributes } from "astro/types";
import type { ButtonStyle } from "../../lib/schema";
type Props = (HTMLAttributes<"a"> | HTMLAttributes<"button">) & { href?: string; variant?: ButtonStyle; nd?: Record<string, string> };
const { href, variant = "style-1", nd = {}, class: extra, ...rest } = Astro.props;
const look = {
  "style-1": "bg-accent text-on-accent hover:bg-fg active:bg-fg-muted",
  "style-2": "text-fg shadow-ring hover:bg-fg hover:text-bg active:bg-fg-muted active:text-bg",
}[variant];
const cls = ["btn text-label", look, extra];
---
{href
  ? <a class:list={cls} href={href} {...rest as HTMLAttributes<"a">} {...nd}><slot /></a>
  : <button class:list={cls} {...{ type: "button", ...rest } as HTMLAttributes<"button">} {...nd}><slot /></button>}
```
Every class here is a token: `shadow-ring` is the style guide's 1px inner stroke in the text colour (`shadow.ring` in `tokens.json`), so the outline never moves layout. A value the style guide lacks is added there first. Its words come in its slot from the caller, with their keys in `nd` (the words' `nd(key, "link")` and, for a link `neudesk.json` declares, `ndLink(key)`); `Action.astro` does that from a section's view (`{ label, href, linkKey, style, styleKey }`), marking the style's field with `ndStyle(styleKey)` so Neudesk's editor offers the button's named styles (`03-neudesk.md` 5.12).

Its shape, press and transitions (`.btn`: the pill, the 48px height, the hover fill easing over `fast`, the press scaling to 0.96 with motion on) live in `src/styles/global.css`, from tokens; a component's own motion lives in a small stylesheet beside it or in `src/scripts/`.

## 4. Sections
- One section component per Figma section, its layout from the frame (`06-layout-responsive.md`), built from atoms.
- Takes one props object from the page's loader: its words, keys, pictures and links (a view, `heroView(page)` and the like in `src/lib/content.ts`).
- Every block inside it carries its load-in (`data-reveal`, or a list's `data-reveal-list`) (`07-motion.md` section 4).
- The section's own anatomy is consistent across the site: an eyebrow or label, a title, then content at the section's head gap.
- **Variants are named and chosen in content:** a Figma variant of a section is a value of its `variant` (`hero` is `split` or `centered`), listed in `SECTIONS` in `schema.ts`; the schema refuses any other, and the component draws each. Never a second component for a variant.
- **A page made of sections lists them in its file,** in order: `"sections": [{ "section": "hero", "variant": "split" }, ...]`, drawn by `src/components/sections/Sections.astro`. Each section's fields are named after it (`hero_title`, `features_items`), the same in every page file that holds it, so a page can hold each section once and a new order changes no key. `neudesk.json` declares the list in `sections` (never `lists`, whose items must all have the same fields), with `sections.*.section` and `sections.*.variant` under `fixed` and a sample of each section an editor may add, so people add, move and remove sections in Neudesk (`03-neudesk.md` section 5.11). `Sections.astro` chooses each section in the loop's own callback, a `switch` whose every case returns its section inside the item's `nd` mark.
- **A page keeps one `h1` whatever sections it has.** It is the hero's title; where people took the hero out or hid it in Neudesk, `Sections.astro` gives it to the first section shown (`heading`, in the section's own text style), and where every section is hidden the page's title is the `h1`, unseen. A section of your own takes `heading` and draws its title with it, or removing the hero fails `check:seo` and holds the publish (`scripts/edits.test.mjs` builds that page).
- An interactive part keeps its behaviour in its own module in `src/scripts/parts/`, mounted on its own root by a data attribute (`data-tabs`), and its words in content (the starter's in `globals/site.json` `ui`: a marquee's Pause and Play, a carousel's names and buttons, with `{n}` and `{count}` filled by the component).

### The starter's sections and patterns
Each is a working example: built from atoms and tokens, keyed for Neudesk, every state shown, every change of state animated and recorded (`07-motion.md` section 9), at rest under reduced motion, axe clean. The home page (`/`) shows each section in one variant and the sample landing page (`/landing/`) in the other. Keep the ones the design uses, restyle them to the frames, and delete the rest with their fields, schema and `SECTIONS` entry.

| Section | Variants | Built of | Notes |
|---|---|---|---|
| Hero (`Hero.astro`) | `split` (words beside the picture from 640, 7 and 5 columns from 1024), `centered` | eyebrow, headline (`data-split`), intro, two `Action`s, a picture | The page's `h1` while it's shown; its first button a typed link (`hero_cta.link`), its second an href (`hero_secondary_href`) |
| Logos (`Logos.astro`) | `marquee`, `grid` (2, 3, 6 columns) | a title, pictures with their alt text | The **marquee** (`parts/marquee.ts`): the set and a copy hidden from assistive technology travel without end at `speed.loop`, only on screen, stopped in a hidden tab, easing to a stop under the pointer, with a Pause button (WCAG 2.2.2) whose words crossfade; wrapped at rest under reduced motion |
| Features (`Features.astro`) | `grid` (1, 2, 3 columns), `tabs` | `SectionHead`, pictures, titles, descriptions | The **tabs** (`parts/tabs.ts`): the highlight slides, the panels crossfade over each other, the box eases to the new height; arrow keys, Home and End |
| Work (`Work.astro`) | `grid` | `Card`s of the published projects, a link to all | Home only (its words in `pages/home.json`) |
| Testimonials (`Testimonials.astro`) | `carousel`, `grid` | `SectionHead`, quotes, names, roles | The **carousel** (`parts/carousel.ts`): Previous and Next (and the arrow keys) slide the track from wherever it is, wrapping past the ends; slides out of view are inert; the position is announced and crossfades; nothing moves by itself |
| Pricing (`Pricing.astro`) | `cards`, `rows` | plans, each with its inclusions and an `Action` in its own named style | Every price in the starter is sample, and the section says so |
| FAQ (`Faq.astro`) | `accordion`, `list` | questions and answers | A list declared in `neudesk.json` (`own.faq.items`, 0 to 12): the list and each item keyed (`list`, `item`). The **accordion** (`parts/accordion.ts`): each answer's height eases from wherever it is, its words fade in a beat after, the mark turns; closed answers are `hidden="until-found"`, so find in page opens them; arrow keys, Home and End |
| Call to action (`Cta.astro`) | `band`, `split` | a title, a sentence, two `Action`s | |

The atoms they share: `Button` (style 1 and 2), `Action` (a Button from a view, its link keyed), `SectionHead` (a section's title and lead), `Card` (a picture, title and summary that are one link, rising on hover).

### Building blocks
Five interactive components a page or a section uses as they are, in `src/components/ui/`, shown live on `/system/` with sample words. Each is a component with typed props (`interface Props`, its values written inline as `{ value: string; key: string }`), styled only from tokens, with no outside script. Each works without JavaScript as far as its pattern allows, and on Neudesk's still canvas (which runs no site script) it reads whole. Each moves with the motion tokens, and at once under reduced motion. Their words come from props (each value with its key, `nd()` on the element showing it) or, for the words every instance shares, from `globals/site.json` `ui`. Their scripts are modules in `src/scripts/parts/`, mounted from `Base.astro` on their own roots, so an instance added anywhere works.

| Component | Props | Slot | Without JavaScript | With the script |
|---|---|---|---|---|
| `Dialog` | `open` (the button's words), `title` (the dialog's title and accessible name), `variant` (the button's named style, `style-2` by default), `id` (made from `title`'s key when left out) | The dialog's body | The browser's `<dialog>`: the button opens it where the browser has invoker commands (`commandfor`, `command="show-modal"`); Close (`ui.close`, a `method="dialog"` form), Escape and a click outside (`closedby="any"`) close it | `parts/dialog.ts`: opens it where invoker commands are missing, keeps Tab inside it, closes it on a click outside where `closedby` is missing, gives focus back to the button. Fades and rises in and out (CSS, `@starting-style`), the backdrop `color.scrim`; the page behind holds still, smooth scrolling included (`data-lenis-prevent` on whatever scrolls by itself over the page: the dialog, the popover, the cookie banner) |
| `Popover` | `open` (the button's words), `variant`, `id` (made from `open`'s key) | The panel's contents | The browser's popover (`popover`, `popovertarget`): opens and closes, Escape and a click outside close it, the button says whether it's open, focus goes back to it; under the button by CSS anchor positioning | `parts/popover.ts`: places the panel under the button where anchor positioning is missing. Fades and drops in and out (CSS) |
| `Tabs` | `label` (the tab row's accessible name), `items` (each `title` and `body`), `id` (made from `label`'s key) | none | Stacked: every panel under its own title, no tab row | `parts/kit-tabs.ts`: the panels become tab panels and Neudesk's `tabs` part runs, as in the features' tabs above |
| `Accordion` | `items` (each `title` and `body`), `single` (one open at a time, the browser's `name`), `heading` (`h2`, `h3` or `h4` for the titles, `h3` by default) | none | The browser's `<details>` and `<summary>`: opens and closes by pointer and keyboard; find in page opens a closed item | `parts/details.ts`: each item's height eases from wherever it is, its words fade in a beat after, the mark turns; one at a time eases the others shut; arrow keys, Home and End between titles |
| `Carousel` | `label` (its accessible name), `items` (each `title` and `body`), `autoplay` (off by default), `id` (made from `label`'s key) | none | A row that scrolls sideways and snaps, every slide reachable, no buttons | `parts/kit-carousel.ts`: Neudesk's `carousel` part, as in the testimonials' carousel above (Previous and Next from `ui`). With `autoplay`, a slide stays `motion.duration.dwell`; Pause and Play (`ui.slides_pause`, `ui.slides_play`, crossfading); held under the pointer and with focus inside; only on screen and in a shown tab; never under reduced motion; the position not announced while it plays |

A section that needs one of these uses the component (or Neudesk's part on its own markup, as the features, testimonials and questions do), never a second copy of its behaviour.

## 5. Icons and illustrations
- Icons are SVG components (`<Icon name="arrow-right" />`) from one sprite or folder, coloured with `currentColor`, sized by tokens. Exported from Figma's icon components as SVG (through the MCP), never redrawn.
- An icon that changes on hover (outline to fill, an arrow sliding through) has both drawings.
- Coded illustrations keep their words in content fields (kind `illus`), or list them in the manifest's `inCode`.
- Raster pictures go through `src/lib/images.ts` and Astro's `<Image>` / `<Picture>`, with `widths` and `sizes` that match the frame's (`08-seo.md` section 7), `loading="lazy"` below the first screen, and an explicit width and height (no layout shift).

## 6. The live style guide page
An internal page, `/system/` (`src/pages/system.astro`), built from the tokens and the components themselves: every token (colours with their contrast ratios, type styles, spacing, radii, shadows, motion with each duration and ease playable, each motion preset live (`07-motion.md` section 11), staggers, distances, speeds, breakpoints, layout), and every component with every variant and state live, its Figma name and node id, and how to use it. It is the code twin of Figma's style guide, and the place to check a change. The starter's draws every token of `design/tokens.json` straight from the file (a new token appears with no code change, which the static theme allows, `04-foundations.md` section 1) and Button's two named styles; add each component as it is built (the sections' variants are on the home and landing pages).
- `noindex` (`seo_noindex: true` in its file), so it is out of the sitemap too, and linked from nowhere on the site.
- **In Neudesk's manifest, like any page,** with `ref` `system` (the starter's), its words in a content file (`pages/system.json`), so Neudesk lists it with the other pages and its words change there like any page's. Token names and values it draws from `tokens.json` are code.
- Updated in the same pull request as any component change.

## 7. Changing a component
1. Figma first: the component's master changes (never a detached copy).
2. The code, with its states.
3. Every page that uses it, checked at the check sizes; if the markup of existing pages shouldn't change, prove the built HTML is identical before and after (`11-quality.md`, Refactors).
4. `/system/` updated.
