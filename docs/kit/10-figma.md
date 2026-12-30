# 10. Figma

The pages are designed in Figma first (phase 2), the style guide is pulled out of the approved pages (phase 3), and the code is built from both (phase 4). Once a frame is approved, it is the spec for layout and look: the build matches it, and Figma and the build always match.

## 1. The file
One Figma file for the site (its key in `docs/project/accounts.md`). Its pages, in this order:
| Page | Holds |
|---|---|
| Cover | The file's thumbnail |
| Read me | How the file works: this list, the frame sizes, the naming, the status words |
| References | The owner's moodboard and references (`docs/project/design-direction.md`), with where each came from |
| Sitemap | The pages and how they link (from `docs/project/sitemap.md`) |
| `Page / <Name>` | One Figma page per site page: its Desktop and Phone frames, its states |
| Style guide | Foundations: colour (with each pair's contrast), type, spacing and layout, radius and effects, motion notes |
| Components | Every component with its variants, properties and states |
| Assets | Logo, icons (outline and fill where both exist), illustrations, picture crops |
| Sandbox | Explorations; never the source of a build |
| Archive | Retired versions, kept for reference |

## 2. Naming
- Frames: `<Page> / Desktop` (1440 wide) and `<Page> / Phone` (390 wide), side by side, the phone 100px to the right of the desktop.
- Sections: `Section / <Name>` (the name the code's section component will take). Slots: `Slot / <Name>`.
- Every layer named for what it is. No `Frame 123`, no `Rectangle 4`.
- States as their own frames beside the page (`Home / Desktop / Menu open`) or as component variants.
- Status in each frame's description: `Draft`, `For review`, `Approved <date>`, `Changed after approval`.

## 3. Phase 2: designing the pages
1. **Start from the content.** Every frame uses the owner's real words and pictures from `docs/project/content-inventory.md`. Where there are none yet, the placeholder (`Project summary, supplied by the owner.`), never lorem ipsum, never invented copy.
2. **Order:** Home first (it sets the language), then the work listing, a project page, About, Contact, the 404, then the rest of `sitemap.md`.
3. **Desktop, then phone,** for each page (`06-layout-responsive.md` section 5 for the conversion).
4. **Build well even while exploring:** auto layout everywhere with explicit Hug, Fill or Fixed; one spacing scale (the starter's steps until the style guide sets its own); a small set of text styles and colours as local styles from the start, so phase 3 consolidates rather than reverse-engineers.
5. **Design every state the page has:** hover and focus on links, buttons and cards; an open menu; a fold open; a filter applied, and the empty result; a form's errors, sending and done; loading. A state not drawn is a state not built.
6. **Write the motion** in the frame's or component's description: what moves, in what order, how long, what triggers it (`07-motion.md`'s vocabulary: load-in, rise, fold, glide, crossfade). Figma's prototype can show it too, but the description is the spec.
7. **Review:** the owner, and Novensum, review each page in Figma (comments on the frames). Resolve every comment with a change or an answer. Approval goes in the frame's description and in `docs/project/figma.md`.

## 4. Working through the Figma MCP
- Start a session on the file key, as the MCP server's instructions say, before any other call.
- **Read before writing:** `get_metadata` (structure and the real numbers), `get_screenshot` (what it looks like), `get_design_context` (a code reference for a frame), `get_variable_defs` (the variables a frame uses).
- **Writing** (`use_figma`): load Figma's `figma-use` skill first (Claude Code), one page per script call, return every node id it creates or changes, and take a screenshot after every structural change to check it.
- `get_design_context` returns a reference, not the site's code: adapt it to the starter's components and tokens; never paste it in.
- **Fonts:** the MCP can only lay out text in fonts Figma can load for it. If the site's font is a local file the MCP can't load, use a font-family variable on every text style: a font the MCP can load while the agent edits, the real font (set in the Figma desktop app) for review. Note which is set in the Read me page.
- Never detach an instance to change it: change the main component, or add a variant or property.
- Exports: icons and vector art as SVG (`exportAsync` with `SVG_STRING`), pictures at 2x, converted to WebP once (never recompress illustrated art).

## 5. Phase 3: the style guide, pulled out of the approved pages
1. **Collect** every colour, text style, spacing value, radius and effect the approved pages use (a read-only `use_figma` script can list them, with the layers using each).
2. **Reduce** to a system: near-duplicates merged (two greys a shade apart become one), spacing onto one scale, type onto a short list of styles. The owner approves any visible change this causes.
3. **Make the variables,** in collections that mirror the code (`04-foundations.md`):
   | Collection | Modes | Holds |
   |---|---|---|
   | Primitives | one (hidden from pickers) | the raw palette |
   | Color | Light (and Dark, if designed) | semantic colours, aliased to primitives |
   | Spacing | one | the scale: `space/0` to `space/160` |
   | Radius | one | `radius/sm`, `md`, `lg`, `pill`, `none` |
   | Layout | Desktop, Tablet, Phone | wrap, gutter, section padding |
   | Type | Desktop, Tablet, Phone | font sizes and line heights the text styles bind to |
   | Motion | one | durations (numbers, ms), eases (strings: `0.22,1,0.36,1`), stagger, rise distance |
   Give every variable its web code syntax (`var(--color-fg)`, `var(--spacing-24)`), so Dev Mode and the MCP name the same token the code uses.
4. **Text styles** for every type role, bound to the Type variables; **effect styles** for shadows.
5. **Components** for every repeated element, with variants and properties named as the code's props (`variant`, `size`, `icon`) and every state (`05-components.md` section 2).
6. **Rebind the pages:** every fill, stroke, text, gap, padding and radius in every approved frame bound to a variable or style; every repeated element an instance. A read-only script lists what's left unbound or detached; the gate needs that list empty.
7. **Export** `design/tokens.json` (`04-foundations.md` section 9), run `npm run tokens`, and record the component list in `docs/project/figma.md`.

## 6. Phase 4: from frame to code
For every section, before building:
1. Read the frame's numbers (`get_metadata` or `get_design_context`): every size, padding, gap, alignment, where each element sits. Read both Desktop and Phone.
2. Map each value to a token and each element to a component. Anything that doesn't map: stop. It is either a mistake in the frame or missing from the style guide; fix it in Figma first.
3. Read the motion notes and the states.

## 7. Comparing (no comparison, no done)
After building a section or page:
1. Screenshot the frame (`get_screenshot`) and the page (Playwright) at the frame's own width (1440 and 390), and at 1920 and 2560 x 1300 at 1.5x.
2. Compare side by side, element by element: positions, sizes, spacing, type, colour, alignment, crops.
3. Fix every difference over 4px. A difference that is right in code (a browser limit, an approved change) is written up in `docs/project/figma.md` with its reason, and the owner agrees.
4. Record the comparison in `figma.md`: the page, the frames, the sizes, the result.
5. Line wraps that differ slightly between Figma and the browser at the same style and width are not differences, unless they change the layout.

## 8. Figma and the build always match
- A change asked for directly in code (by the owner, after approval) goes back into Figma: the frame is updated, or marked `Changed after approval` with a note of what changed, until it is.
- A change in Figma after a page is built is a change request: it goes through the owner, then into code, then the comparison again.
- `docs/project/figma.md` always says, per page: designed, approved, in the style guide, built, compared, and anything that differs.
