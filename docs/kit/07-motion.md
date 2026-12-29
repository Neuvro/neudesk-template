# 07. Interactions and animation

Motion is part of the design, not decoration: it shows what caused what, where things came from and where they went. This is the bar every page ships with, without anyone asking, and how to build and prove it.

## 1. Principles
1. **Motion shows a cause and its result.** Something moves because the visitor did something, or to show how a thing works. Nothing moves only to move.
2. **Quick to respond, slow to settle.** A fast start and a long soft landing (the `out` ease). Nothing snaps, nothing bounces except a small pop.
3. **Every change can be interrupted.** A second click, a reversal, a fast scroll or fast typing picks up from where things are on screen, never from the start, and never leaves something stuck half way.
4. **Short travel.** Rises of about 28px, drops of a few pixels. No big zooms, no spins, no fast flashes (never more than three flashes a second).
5. **Linked things share one timeline.** Parts that move together are one GSAP timeline, so they can't drift apart.
6. **The end state is the layout.** When motion ends, the page is exactly what it would be with no motion (`clearProps` what a tween set). Never swap a text's markup at the end of an animation.
7. **Reduced motion is a full experience:** everything at rest and visible, every state still clear, no smooth scrolling, no page transitions, illustrations on their still frame.

## 2. The bar: what every page ships with
1. **Load-ins on all content, element by element.** Each heading, paragraph, card, row, picture and list item reveals on its own as it enters, never a whole section or panel at once. Things that enter together play in reading order, 60 ms apart, never more than 480 ms after the first, so a fast scroll never leaves a trail. Content already scrolled past is simply there.
2. **Every change of state animates.** Filters, folds, tabs, carousels, counters, menus, dialogs, form errors, the nav filling on scroll. Never an instant swap.
3. **Hover, focus and press on everything usable,** including a card or row that is one link. The hover is visible on the surface it sits on.
4. **Sticky things arrive and leave gently** (fade over their last stretch of travel), never pop out from under the nav.
5. **Anything that loops runs only while on screen,** pauses in a hidden tab, and holds while the pointer or focus is on it.
6. **The first screen loads in** as one choreographed sequence (the nav, the headline's lines, then the rest), and every page does, however it was reached.

## 3. Timing
From `design/tokens.json` (`motion`), in CSS as `var(--dur-*)` and `var(--ease-*)`, in GSAP from `src/scripts/motion/tokens.ts`. The starter's values:
| Job | Duration | Ease |
|---|---|---|
| Hover colour, icon swap | `fast` 160 ms | `out` |
| Small swaps, fades between states, crossfades | `base` 300 ms | `out` |
| Folds, slides, tabs' highlight, filters gliding, underline wipes | `slow` 560 ms | `out`, or `inout` for travel that stops |
| Load-in fade | `reveal` 800 ms | `out` |
| Load-in rise, headline lines from masks | `rise` 1100 ms | `out` |
| Small pops (a dot, a check) | `base` | `pop` |
| A loop's travel (a marquee) | its distance over `speed.loop` (40 px a second) | none (linear), easing only to a stop and back (`slow`, `out`) |
- **Staggers:** `stagger.each` (60 ms) in reading order, capped at `stagger.cap` (480 ms) for the whole group; headline lines 90 ms apart.
- **Eases:** `out` `cubic-bezier(.22,1,.36,1)` for almost everything; `inout` `cubic-bezier(.65,0,.35,1)` for travel that stops; `pop` `cubic-bezier(.34,1.56,.64,1)` for small pops only.
- UI motion stays between 160 and 700 ms. Only load-ins and page transitions run longer.
- The style guide may change these values; it changes them in Figma's motion variables, never in code.

## 4. Load-ins (in the starter)
Mark each block; `src/scripts/motion/reveal.ts` does the rest:
```astro
<h2 data-reveal {...nd(k.work_title)}>{h.work_title}</h2>
<p data-reveal {...nd(k.work_intro)}>{h.work_intro}</p>
<ul data-reveal-list>{items.map(i => <li>...</li>)}</ul>   <!-- each child reveals on its own -->
```
- A block reveals when its top passes 92% of the window, or at the page's end when it sits too near it for that (`enters` in `motion/enter.ts`): fades over `reveal`, rises `distance.rise` over `rise`, in reading order with the capped stagger.
- **Hide with `opacity`, never `autoAlpha` or `visibility`,** in every script (`scripts/motion.test.mjs` refuses them): the Tab key passes over anything `visibility: hidden`, so every link and button still under the window would be out of a keyboard's reach. A block that takes the focus before it has come in shows at once, without moving it: a press gives the focus too, and a button that jumps under the pointer misses its click. `npm run check:pages` presses Tab through every page and fails on one it can't reach, and on a block still hidden at the page's end.
- `global.css` hides marked blocks only while scripts run with motion on (`.js:not(.motion-ready)`), so a page without its script, or with reduced motion, shows everything.
- A card or panel reveals as one; a list or grid reveals item by item (`data-reveal-list`), never as one block.
- An element with its own transitions keeps them; never put `data-reveal` on an element a loop animates.

## 5. Headlines (in the starter)
`data-split` on a heading: `src/scripts/motion/title.ts` splits it into lines with SplitText as it comes into view (masks, `aria: "auto"` so screen readers read the words once), and each line rises from its mask; once risen, the masks stop clipping, so a tight display line-height never cuts a descender (g, p, y) off the line above. It re-splits when fonts load or the width changes (`autoSplit`).
```astro
<h1 class="text-display" data-split {...nd(k.hero_title)}>{h.hero_title}</h1>
```
- The Neudesk key stays on the heading, which holds the whole value; never on a split piece.
- Split only headings (lines or words). Splitting long body text into characters costs the page and the reader.

## 6. Scrolling
- **Smooth scrolling is optional** (the design decides): `src/scripts/motion/smooth.ts` runs Lenis on GSAP's ticker and keeps ScrollTrigger in step; off under reduced motion. Anchors, the keyboard, find in page and the scrollbar must all still work.
- **Scroll-linked motion** (`ScrollTrigger` with `scrub`): parallax of a few percent, a line drawn as a list scrolls, a picture easing in scale. It follows the scroll; it never takes the scroll over. Never hijack the wheel to jump between sections unless the design is built around it and it passes every check in section 9.
- **Pinning** (`pin: true`) only for a short sequence, with the same content reachable without it on phones and under reduced motion.
- Refresh triggers after layout changes (`ScrollTrigger.refresh()` after fonts and late pictures load).
- The nav: hides on scroll down, returns on any scroll up, fills (a background and blur) once the page has scrolled.

## 7. Page transitions
- The browser's cross-document view transitions (`@view-transition { navigation: auto; }` in `global.css`): the old page fades or slides out as the new one comes in, with no script and no client router. Off under reduced motion.
- Customise with `::view-transition-old(root)` and `::view-transition-new(root)` animations using the motion tokens. A shared element (a project's cover from the grid to its page) gets the same `view-transition-name` on both pages.
- Each page loads fresh: its scripts start clean, its load-in plays, menus arrive closed, the page at its top or its anchor.
- Browsers without cross-document view transitions simply navigate.

## 8. Interactions
Patterns. Adapt each to the design, then record it (section 9) before calling it done. The starter builds four of them, each a module in `src/scripts/parts/` mounted on its own root and each recorded with `npm run interaction` (section 9): the fold (`accordion.ts`), the tabs (`tabs.ts`), the carousel (`carousel.ts`) and the loop (`marquee.ts`), shown on the home page and the sample landing page (`05-components.md` section 4).

**Buttons and links (CSS, tokens only):**
```css
.btn { transition: transform var(--dur-fast) var(--ease-out), background-color var(--dur-fast) var(--ease-out); }
.btn:active { transform: scale(0.96); }
```
Transform and opacity for movement; colour only for short hover changes. Never animate padding, margin, width or gap. A text link shows its hover and press on its underline and words: the starter's `link` class (`global.css`) eases the underline from the line colour to the text's on hover and on the current page, and dims the words while pressed. A design may instead wipe the underline in from the left on hover and focus and out to the right, always played in full, on every line the link wraps to.

**A fold (read more, FAQ, details), interruptible:**
```ts
import { gsap } from "gsap";
import { dur, ease } from "./tokens";
const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export function folds() {
  for (const root of document.querySelectorAll<HTMLElement>("[data-fold]")) {
    const button = root.querySelector<HTMLButtonElement>("[data-fold-button]")!;
    const panel = root.querySelector<HTMLElement>("[data-fold-panel]")!;
    button.addEventListener("click", () => {
      const open = button.getAttribute("aria-expanded") !== "true";
      button.setAttribute("aria-expanded", String(open));
      const from = panel.hidden ? 0 : panel.getBoundingClientRect().height; // where it is now, even mid-way
      gsap.killTweensOf(panel);
      panel.hidden = false;
      if (still()) { panel.hidden = !open; return; }
      gsap.fromTo(panel, { height: from, overflow: "hidden" }, {
        height: open ? "auto" : 0, duration: dur.slow, ease: ease.out,
        onComplete: () => { panel.hidden = !open; gsap.set(panel, { clearProps: "height,overflow" }); },
      });
    });
  }
}
```
The arrow turns with a CSS transition on `[aria-expanded="true"]`; the text fades up a beat after the height starts. The starter's accordion (`parts/accordion.ts`) is this fold over a list of questions, with arrow keys between them and closed answers `hidden="until-found"`, so find in page opens them.

**A filter (items leave, the rest glide, new ones rise), with Flip:**
```ts
import { gsap } from "gsap";
import { Flip } from "gsap/Flip";
import { dur, ease, stagger, distance } from "./tokens";
gsap.registerPlugin(Flip);

export function filterTo(list: HTMLElement, keep: (item: HTMLElement) => boolean) {
  const items = [...list.children] as HTMLElement[];
  const state = Flip.getState(items);
  for (const item of items) item.hidden = !keep(item);
  Flip.from(state, {
    duration: dur.slow, ease: ease.out, absolute: true, nested: true,
    onLeave: gone => gsap.to(gone, { opacity: 0, duration: dur.fast }),
    onEnter: come => gsap.fromTo(come, { opacity: 0, y: distance.rise }, { opacity: 1, y: 0, duration: dur.base, stagger: stagger.each }),
  });
}
```
The list's height eases between the two states, the count updates, and a live region says how many matched. Neudesk's `collection` part (`@neudesk-app/astro/parts`) does the filtering, the count and the live region for you, moved by the same motion; it leaves the page's address and the list without a script to the site.

**Tabs** (the starter's `parts/tabs.ts`): the highlight slides to the chosen tab (transform only), the panels crossfade over each other, the panel's container eases to the new height, all from wherever they are. Arrow keys, Home and End move between tabs (roles `tablist`, `tab`, `tabpanel`).

**Carousels** (the starter's `parts/carousel.ts`): Previous and Next (and the arrow keys) slide the track to the next slide from wherever it is, so a second press mid-way carries on, wrapping past the ends; slides out of view are `inert`; the position ("2 of 3", its words from content) is announced in a live region and crossfades. Nothing moves on its own.

**Counters and numbers:** roll in once their group lands, digits on a reel, the rightmost travelling furthest, with a slight overshoot; drawn over the text, so the text never changes markup.

**Menus and dialogs:** open with a short fade and rise; focus moves in and is trapped; Escape closes; focus returns to what opened it; the page behind doesn't scroll. The starter's `Dialog` and `Popover` (`05-components.md` section 4, Building blocks) are the browser's own `<dialog>` and popover, moved by CSS: the open state at rest, its `@starting-style` the state it comes from, and `overlay` and `display` with `allow-discrete` so it stays drawn while it fades out, all over the motion tokens and none of it under reduced motion. The starter's `Accordion` is the browser's `<details>`, its height moved by the fold above (`parts/details.ts`).

**Custom cursors and magnetic effects:** only with a fine pointer, never hiding the real cursor where it matters, off under reduced motion.

**Loops** (a marquee, a live illustration):
- Transform and opacity only, on the compositor (a GSAP tween with `repeat: -1` and `ease: "none"`, or a Web Animation). Never loop colour, shadows, sizes or layout.
- Its pace from the tokens: a cycle's duration is the distance it travels over `speed.loop` (pixels a second), so a wider set takes longer and every loop on the site moves at one speed.
- Seamless: each cycle ends where the next begins, rests drawn into the cycle.
- Runs only while on screen (a ScrollTrigger's `onToggle` plays and pauses it), pauses in a hidden tab, eases to a stop under the pointer or focus.
- Anything that moves on its own for more than 5 seconds can be paused (WCAG 2.2.2): hold on hover and focus, and a visible pause control, or it stops by itself.
- Under reduced motion, its still frame.
- The starter's marquee (`parts/marquee.ts`) does all of this: the set and a copy (`aria-hidden`, no keys) on one row, a cycle as long as the set's width at `speed.loop`, held under the pointer, a Pause button whose words crossfade, and under reduced motion (or without its script) the logos wrapped at rest.

## 9. Proving motion
Judge motion on the finished build (`npm run build && npm run serve`), not under `astro dev`: there the styles arrive after the scripts have measured the page, so blocks far down can stay hidden after a jump.

A screenshot never proves motion. Record it:
1. Serve the build with its real headers: `npm run build && npm run serve`.
2. `node scripts/record-motion.mjs http://localhost:8787/ "<selector>"` samples each matching element's opacity and transform every frame from navigation start, prints when each shows and where it is at fixed times. It fails on a console error, on a selector that matches nothing and on an element in the window that doesn't end shown and at rest; with `--reduce`, on any element not at rest from the first frame.
3. Read the numbers: the order (reading order), the timing (the stagger, the cap), no element visible before its turn, no single-frame jumps, the end state equal to the layout (`transform: none`, opacity 1).
4. Interrupt it and record again: reverse half way, click twice, scroll fast, resize.
   - A change of state: `npm run interaction -- http://localhost:8787 <part>` (`scripts/record-interaction.mjs`) clicks, presses keys and moves the pointer through the part's steps, interrupted runs included, and prints each sampled element's opacity, transform and height at each step and 100, 300 and 600 ms after, and the largest move between two frames (a swap shows as one big jump). The starter's presets: `marquee`, `tabs`, `carousel`, `accordion`, `banner`, the building blocks on `/system/`: `dialog`, `popover`, `block-tabs`, `block-accordion`, `block-carousel`, and the motion presets there: `motion-enter`, `motion-hover`, `motion-reveal` (section 11); add one for each pattern you build. `--reduce` for reduced motion, `--out=<folder>` for the rows as JSON. It fails on a console error, a step it couldn't do, a sampled part that isn't on the page and, with `--reduce`, a part that moves over several frames.
5. `--reduce`: everything visible from the start, nothing moving.
6. At the sizes that matter (`06-layout-responsive.md` section 6), phones included.
7. Put the recording's summary in the pull request.

## 10. Cost
- **A still page does no work.** Nothing runs on every frame while nothing moves; loops sit on the compositor.
- No permanent `will-change`; GSAP and CSS transitions promote layers only while moving.
- No `clip-path` on a large box whose children move (the browser repaints it every frame); use `overflow: hidden` for straight edges.
- Everything a module starts it can stop: modules run inside `gsap.matchMedia()` (or `gsap.context()`), which reverts their tweens and triggers when the condition changes.
- Check a busy page with Chrome's performance panel at 4x CPU slowdown: scrolling stays smooth, and at rest the main thread is idle.

## 11. Motion presets
Named motion any element can carry, CSS only (`src/styles/motion.css`, no script, no library). An element names a preset in `data-motion` and, if it wants other than the preset's own timing, a token in each of `data-motion-duration`, `data-motion-ease` and `data-motion-delay`:
```astro
<div class="rounded-lg bg-surface p-32" data-motion="rise" data-motion-delay="fast">...</div>
<a class="card" href="/work/" data-motion="lift">...</a>
<li data-motion="reveal" data-motion-ease="inout">...</li>
```
Data attributes, not utility classes, because the kit marks motion that way already (`data-reveal`, `data-split`, `data-reveal-list`), and a class stays for a value of the theme.

| Preset | Kind | What moves | Its own timing |
|---|---|---|---|
| `fade` | enter | opacity from 0, once as the page loads | `reveal`, `out` |
| `rise` | enter | opacity from 0 and up `distance.rise` | `rise`, `out` |
| `scale` | enter | opacity from 0 and scale from `scale.enter` | `slow`, `out` |
| `lift` | hover | up `distance.lift` with `shadow.raised`, on the pointer and on keyboard focus (its own, or anything inside it) | `fast`, `out` |
| `glow` | hover | `shadow.glow`, on the pointer and on keyboard focus | `base`, `out` |
| `reveal` | scroll | `rise`'s fade and rise, following the scroll while the element enters the window (`animation-timeline: view()`) | `out`; no duration or delay: the scroll is its clock |

- **Only tokens:** the presets and their own timing are `motion.preset` in `design/tokens.json` (`04-foundations.md` section 8); `npm run tokens` writes the CSS that turns each attribute's token into a variable (`src/styles/tokens.css`). A value that isn't one of the site's tokens makes no rule, so the preset keeps its own timing: never a number in an attribute.
- **One preset an element.** To have a card rise in and lift on hover, put `rise` on a wrapper and `lift` on the card.
- **Enter** presets play once, as the page loads; hidden through their delay (`both`), the layout after. Use them for what's on the first screen; below it, use `reveal`, or the starter's load-ins (section 4). Never both `data-motion` and `data-reveal` on one element.
- **Scroll reveal** without scroll-driven animations in the browser: the element is at rest. Nothing is hidden waiting for a script.
- **Hover** presets ease both ways and show on keyboard focus too; the hover itself only where the device can hover.
- **Reduced motion:** every preset rests. Nothing fades, rises or scales; a hover preset's end state (its shadow) shows at once, without the lift.
- **The design system page** (`/system/`, Motion presets) shows each one live: enter with Replay, hover by pointer and Tab, reveal as it scrolls in. Record them with `npm run interaction -- http://localhost:8787 motion-enter` (and `motion-hover`, `motion-reveal`; `--reduce` too).
- **Your own preset:** add it to `motion.preset` (its kind, and its duration and ease tokens), its keyframes or states to `src/styles/motion.css` on tokens, a sample to `/system/`, then record it.

## 12. The motion package
`@neudesk-app/motion` keeps the site's motion settings in one checked file, `design/motion.json`. Neudesk has no screen
that changes motion today: a developer tunes it by editing the file (Neudesk's site guide, `motion.md`):
1. **The package** (`@neudesk-app/motion`), pinned: `npm install -E @neudesk-app/motion@0.1.1`, imported from
   `"@neudesk-app/motion"`. The template has it. Its check, `npm run check:motion` (`neudesk-motion-check`), refuses a
   `design/motion.json` that breaks the format's rules; `verify` and CI run it.
2. **The runtime** in the base layout's script, after `smooth()` and before the site's own motion: `useGsap(gsap)`,
   `useScroller(...)` with Lenis, `startMotion({ file, tokens })`, with `design/motion.json` (`{ "version": 1 }`) and
   the wait rule for `[data-motion-recipe]` in `global.css` (it waits for `recipes-ready`, never past
   `motion.duration.failsafe`).
3. **Coded motion wrapped in `defineMotion`** (sections 4 and 5 here are: `reveal` and `titles`), its numbers turned
   into knobs whose defaults are **exactly the design's values**, so nothing moves differently until someone tunes it.
   Knobs take the site's motion tokens by name (`knob.duration("rise")`, `knob.ease("out")`, `knob.distance("rise")`,
   `knob.stagger("each")`, `knob.speed("loop")`), or a number with its range. `mount` stops everything it started;
   loops run on `ctx.ticker`; `ctx.reduced()` shows the end state at rest; a carousel names its `states`.
4. **Recipes** for new motion with no code: `data-motion-recipe="<name>"` on an element, the recipe in
   `design/motion.json`, every time, ease, stagger and distance a motion token.

Production carries the runtime and nothing of Neudesk: the package's inspector loads only under `astro dev`.
`npm run check:builds` proves it.
