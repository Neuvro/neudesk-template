# 04. Foundations: tokens and variables

Every visual value the site uses (colour, type, spacing, radius, shadow, layout, motion) is a token, named once and used everywhere: in Figma as a variable, in code as a CSS variable and a Tailwind class, in scripts as a constant. One source, generated outward, so the design and the build can't drift.

## 1. The chain
```
Figma variables and text styles  (phase 3: the style guide)
        | exported by the agent through the Figma MCP (section 9)
design/tokens.json               (committed; the single source in the repository)
        | npm run tokens  (scripts/tokens.mjs)
src/styles/tokens.css            (Tailwind's theme, closed and static: only these values exist, each a CSS variable)
src/lib/tokens.ts                (the same values for scripts: motion, breakpoints)
```
- `tokens.css` and `tokens.ts` are generated. Never edit them by hand; change Figma, export, run `npm run tokens`.
- `tokens.css` is a static theme (`@theme static`): every token is a CSS variable on the page whether or not a class uses it, so a component's CSS and the design system page (`05-components.md` section 6) can name any token (`var(--spacing-80)`). Without `static`, Tailwind keeps only the variables its classes use, and a `var()` of any other is empty.
- Until phase 3 the starter's `design/tokens.json` holds sample values, marked sample.
- `npm run tokens:check` (in CI) fails on any literal colour, number with a unit, arbitrary Tailwind value or spacing step off the scale, anywhere outside the token files. A real exception goes in the script's `ALLOW` list with its reason, and in `docs/project/decisions.md`.

## 2. Three tiers
1. **Primitives** (Figma only, hidden from pickers): the raw palette and numbers. `sand/50` to `sand/950`, `ink/900`, `orange/600`. Never used directly in a design or in code.
2. **Semantic tokens** (Figma and code): what a value is for. `color/bg`, `color/surface`, `color/fg`, `color/fg-muted`, `color/line`, `color/accent`, `color/on-accent`. These are what designs and components use.
3. **Component tokens** (only when a component truly needs its own): `button/primary/bg` aliasing `color/accent`. Rare; prefer semantic tokens.

A semantic token aliases a primitive in Figma; the export writes the resolved value.

## 3. Naming, one name everywhere
| Figma variable | `tokens.json` | CSS variable | Tailwind class |
|---|---|---|---|
| `color/fg-muted` | `color.fg-muted` | `--color-fg-muted` | `text-fg-muted`, `bg-fg-muted`, `border-fg-muted` |
| `space/24` | `space.24` | `--spacing-24` | `p-24`, `gap-24`, `mt-24` |
| `radius/pill` | `radius.pill` | `--radius-pill` | `rounded-pill` |
| text style `display` | `text.display` | `--text-display` (with line height, tracking, weight) | `text-display` |
| `shadow/raised` (an effect style) | `shadow.raised` | `--shadow-raised` | `shadow-raised` |
| `shadow/ring` (an effect style: a 1px inner stroke) | `shadow.ring` | `--shadow-ring` | `shadow-ring` |
| `breakpoint/md` | `breakpoint.md` | `--breakpoint-md` | `md:` |
| `motion/duration/slow` | `motion.duration.slow` | `--dur-slow` | (scripts: `duration.slow`) |
| `motion/ease/out` | `motion.ease.out` | `--ease-out` | `ease-out` |
| `motion/speed/loop` | `motion.speed.loop` | (none: pixels a second) | (scripts: `speed.loop`) |

Lowercase, hyphens, the role first. Never a value in a name (`blue-text`, `gray-2`): the name says what it is for.

## 4. Colour
- **Roles, not hues:** `bg` (the page), `surface` (cards, panels), `surface-strong` (pressed, selected), `fg` (headings and body), `fg-muted` (secondary text), `line` (borders and hairlines), `accent` (the brand's action colour), `on-accent` (text on the accent), plus `focus`, `danger`, `success` if the design uses them.
- **Contrast is checked when the token is made,** not later: body text and its background at least 4.5:1; large text (24px and up, or 18.66px bold) and UI parts (borders of fields, icons that carry meaning, focus rings) at least 3:1. Record each pair's ratio in Figma's style guide page.
- **Hover on its own surface:** a hover fill must differ visibly from the surface it sits on. Check it on every surface a component appears on.
- **Dark mode** (if the design has it): a second mode of the same semantic variables in Figma; `tokens.json` gets `color-dark`; the generator writes them under `@media (prefers-color-scheme: dark)` or a `data-theme` switch. Every pair rechecked for contrast. Not in the starter: add it to the generator in the same pull request as the first dark values.
- Brand colour sparingly: actions, active states, one moment per page. Restraint reads as confidence.

## 5. Type
- **One or two families,** self-hosted (woff2 in `src/assets/fonts/`, loaded with `@font-face` and `font-display: swap`), with a licence that allows the web (and the repository, if it is public). Never a font CDN. Record each font's licence in `docs/project/brand.md`.
- **Text styles are tokens:** each has a size, line height, letter spacing and weight (`text.display`, `text.h2`, `text.lead`, `text.body`, `text.label`). In code one class sets all four (`text-display`).
- **Fluid sizes for headings:** `clamp(min, preferred, max)` between the phone frame and the desktop frame, so the type matches Figma at 390 and 1440 and scales between. Body text stays fixed (16 to 18px).
- **Line length:** body copy 60 to 75 characters a line (`max-w` from a layout token).
- **Tight headings, open body:** large headings near 0.95 to 1.1 line height with slight negative tracking; body 1.4 to 1.6.
- Optical details are part of the style: OpenType features (`font-feature-settings`) the design uses are set on the style, so every element gets them.
- Never a size, weight or line height outside a text style. A new need becomes a new style, in Figma first.

## 6. Spacing
- **One scale, in pixels, that the design and the code share:** the starter's is 0, 2, 4, 8, 12, 16, 24, 32, 40, 48, 64, 80, 120, 160. The style guide may change the steps; it never adds one-offs.
- Small steps (2 to 16) inside components; middle (24 to 48) between parts of a section; large (64 to 160) between sections.
- Grouped things sit closer than separate things: the gap says what belongs together.
- In code a spacing class is the step's number in pixels (`gap-24` is 24px). An off-scale step makes no CSS, and `tokens:check` fails on it.

## 7. Radius, borders, shadows
- **Few radii, each with a job:** `sm` for small controls and tags, `md` for cards, `lg` for large panels, `pill` for buttons and chips, `none` where edges meet. The design picks them; don't mix near values (6 and 8).
- **Hairlines don't move layout:** draw 1px borders as an inset shadow or an outline when a border would shift content by a pixel between states. The starter's is `shadow.ring` (`shadow-ring`, a 1px inner stroke in the text colour), which Button style 2 draws its outline with.
- **Shadows sparingly,** as named tokens (`raised`, `ring`, `overlay`, `glow` for the glow preset), never typed in a component.

## 8. Layout and motion tokens
- **Layout:** the content's widest width (`layout.wrap`), the side gutter per breakpoint (`layout.gutter`), the section padding per breakpoint (`layout.section-y`). The utilities `wrap` and `section` use them. Details: `06-layout-responsive.md`.
- **Breakpoints:** `sm`, `md`, `lg`, `xl` in `tokens.json`; Tailwind's variants and `tokens.ts` read them.
- **Motion:** eases (cubic beziers), durations (milliseconds), staggers, travel distances (pixels) and speeds (pixels a second: `speed.loop`, how fast a loop such as a marquee travels), in `tokens.json` under `motion`. CSS gets `--ease-*` and `--dur-*`; GSAP gets CustomEase curves, seconds, distances and speeds (`src/scripts/motion/tokens.ts`). Values and their jobs: `07-motion.md` section 3.
- **Motion presets:** `motion.preset`, each preset by name with its kind (`enter`, `hover` or `scroll`) and its own duration and ease (token names; a scroll preset has no duration), with `motion.distance.lift`, `motion.scale.enter` and `shadow.glow` for what they move. CSS gets `--distance-*`, `--scale-*` and the rules that read an element's `data-motion` attributes (`07-motion.md` section 11).

## 9. Exporting from Figma (phase 3)
The Figma MCP server reads variables (`get_variable_defs` for the variables a frame uses) and can run a read-only script (`use_figma`) that lists every local variable collection, its modes and values, every text style and every effect style. Export with a read-only script, never by hand-copying:
1. Read every collection (`figma.variables.getLocalVariableCollectionsAsync()`, `getLocalVariablesAsync()`), resolving aliases to their final values, every text style (`getLocalTextStylesAsync()`) and effect style (`getLocalEffectStylesAsync()`).
2. Write them into `design/tokens.json` in the shape the starter's file has (`color`, `font`, `text`, `space`, `radius`, `shadow`, `breakpoint`, `layout`, `motion`). Colours as hex (`#RRGGBB` or `#RRGGBBAA`); sizes in px, or the clamp the style guide records for fluid headings.
3. `npm run tokens`, then `npm run verify`, then look at the internal style-guide page (`05-components.md` section 6) beside Figma's style guide page.
4. Commit `tokens.json` and the generated files together, with what changed.

Figma's REST API for variables needs an Enterprise plan; the MCP route works on the plans the MCP server supports.

## 10. Rules
- No literal visual value outside `design/tokens.json`. Not in components, not in CSS, not in scripts, not in content.
- A missing value is added to the style guide in Figma first, then exported. Never invented in code.
- Changing a token's value changes the design everywhere it is used: check the pages it touches at the check sizes (`11-quality.md`).
