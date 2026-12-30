# 06. Layout and responsive design

How pages are laid out, how they change from a phone to a 4K monitor, and where to check them. The approved Figma frames decide every layout; this file is how the frames and the code agree.

## 1. Frames
- **Desktop at 1440 wide, phone at 390 wide.** Every page is designed at both (phase 2). Tablet is not drawn: the layout is fluid between them, using the breakpoints below.
- The phone frame is a conversion of the desktop one (section 5), never a different design and never different words.
- Big screens (1920, 2560) and small laptops (1366 x 657) are checked, not drawn: the content width caps and the type scales (section 3).

## 2. The grid
- **Content width:** `layout.wrap` (the starter: 1376px, the 1440 frame less two 32px gutters). Content is centred and capped; backgrounds and full-bleed pictures run the full width.
- **Gutters:** `layout.gutter` per breakpoint (the starter: 24 under 640, 40 from 640, 32 from 1024).
- **Columns:** 12 columns on desktop, 6 on tablets, 4 on phones, with the gutter as the column gap, unless the design sets its own. Every left edge in a column sits on the same line: titles, body, pictures and buttons share the column's start.
- **Sections:** `layout.section-y` top and bottom (the starter: 80, 112, 160). Every section uses the `section` utility; one section's spacing never differs by hand.
- **Section anatomy:** label or eyebrow, title, then the content at a fixed head gap. Actions or a lead beside the title on desktop, under it on phones.
- **Grouped things touch or nearly touch** (the smallest spacing steps); separate things take a section gap. Spacing says what belongs together.

## 3. Breakpoints
| Name | From | Layout |
|---|---|---|
| (base) | 0 | Phone: one column, stacked sections, full-width primary buttons and fields |
| `sm` | 640 | Large phones and small tablets: two-column grids where cards are small |
| `md` | 1024 | Desktop layout: rows side by side, the desktop nav |
| `lg` | 1280 | Full-size type |
| `xl` | 1920 | Large screens: content capped at `wrap`, type at its maximum |

- Mobile first: base styles are the phone's; `sm:`, `md:` and the rest add the larger layouts.
- **Fluid type and spacing between breakpoints:** headings use `clamp()` from their phone size to their desktop size (`04-foundations.md` section 5), so the layout never jumps at a breakpoint except where the design changes arrangement.
- **Height matters too:** a section meant to be read as one unit (a hero, a project's opening) fits a laptop window: check at 657, 730 and 900 tall. Use `svh` units for anything sized to the window, and let tall compositions scale with the window's height before they overflow.

## 4. Pictures and media in the layout
- Every picture has its aspect ratio set by its slot (`aspect-*` from tokens, or the image's own width and height), so nothing shifts as it loads.
- Crops are art direction: where the phone needs a different crop, use `<Picture>` with a phone source, both from content (`hero_image.file` and `hero_image.mobile`).
- Full-bleed pictures span the window; text over a picture keeps 4.5:1 contrast at every crop (a scrim token if needed).

## 5. Desktop to phone conversion (in Figma and in code)
1. Rows become stacks; card rows go to one column; stat or logo grids go to two columns.
2. Side-by-side title and actions become stacked, actions under the title.
3. Primary buttons and form fields fill the width.
4. Pictures keep their subject in frame: set a phone crop where the desktop crop loses it.
5. Type steps down to the phone sizes of each text style; spacing to the phone values of the layout tokens.
6. The nav becomes the phone menu (a full-screen or sheet menu, with focus trapped while open and the page's scroll locked).
7. **Never new or different words for phones.** Shortening needs the owner's OK.
8. Hover effects have a touch equivalent or none: nothing important is reachable only by hover.

## 6. Check sizes
Check every page at each of these (Playwright viewports), with no horizontal scroll, no clipped or overlapping text, and the layout matching its frame:
| Size | Why |
|---|---|
| 360 x 740, 390 x 844, 430 x 932 | Phones: small, the frame, large |
| 768 x 1024, 1024 x 1366 (touch) | Tablets |
| 1366 x 657, 1440 x 900 | Laptops (657 is a short laptop window) |
| 1920 x 1080 | Desktop |
| 2560 x 1300 at 1.5x | A large 4K monitor at 150% scaling (how Novensum reviews) |
Plus keyboard only, reduced motion, and the browser's zoom at 200% on one desktop size (text reflows, nothing lost).

## 7. Frame parity
- The approved frame is the spec for layout: sizes, padding, gaps, alignment and where each element sits. Read the real numbers from Figma (the MCP's `get_design_context` or `get_metadata`), never estimate from a screenshot.
- After building a section, compare the frame's screenshot and the page's at the frame's own width, side by side, element by element. Fix every difference over 4px, or write it up in `docs/project/figma.md` with its reason and get the owner's OK (`10-figma.md` section 7).
- Line wraps can differ slightly between Figma and a browser at the same width and style: that is not a difference to fix, unless it changes the layout.
