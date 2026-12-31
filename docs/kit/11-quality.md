# 11. Checking the work

Nothing is done until it is checked. Scale the checks to the change, run them after every step, and report what each showed. A check that couldn't run is reported as not run, never as passed. Never weaken a check to make it pass.

## 1. The checks
| # | Check | How | Passes when |
|---|---|---|---|
| C1 | Tokens | `npm run tokens:check` | No literal colour, number with a unit, arbitrary class or off-scale step outside the token files |
| C2 | Words | `npm run words` | No words in components, layouts, pages or scripts, the markup inside an expression included (the items a `.map()` returns, what a condition shows) |
| C3 | Types | `npm run check` | 0 errors |
| C4 | Content | `npm run build` | The schema accepts every content file; the build completes |
| C5 | Review build | `npm run build:review` | Builds, with the manifest written |
| C6 | Production clean | `npm run check:builds` | No Neudesk marker in production; review equals production but for keys, manifest and frame-ancestors |
| C7 | Neudesk | `npm run check:neudesk` | The contract file, content, collections, links and locks read; every key in the review build points at a value, every `data-nd-link` at a declared link, every page a typed link names has a `ref` |
| C8 | Hand-over limits | `npm run check:handover` | Within 250 MB, 20,000 files, 25 MB a file |
| C9 | Pages in a browser | `npm run build && npm run serve`, then `npm run check:pages` | Every page the build made (each `index.html` in `dist/`, noindex and internal pages included) at 7 sizes: no console or CSP error, no sideways scroll, no request to another origin, the Tab key reaching every link, button and field, every menu and popover inside the screen at 390, the missing page answering 404; axe at WCAG 2.2 AA clean, with and without reduced motion |
| C10 | Frame parity | `10-figma.md` section 7 | Every difference over 4px fixed or written up and agreed |
| C11 | Motion | `npm run motion -- <url> "<selector>"` for load-ins; `npm run interaction -- <base url> <part>` for a change of state (`07-motion.md` section 9) | The order, timing and end state as designed; interrupted runs recover from where they are; no single-frame swap; `--reduce` shows everything at rest; no console error |
| C12 | Keyboard and screen reader | By hand (section 3) | Everything reachable, visible focus, names make sense |
| C13 | Speed | `npx --no-install neudesk speed dist-review /` | Performance 90 or more on desktop; mobile as agreed with the owner; no layout shift |
| C14 | Security headers | `curl -sI <address>` against `npm run serve` or the deployed site | HSTS, CSP, nosniff, referrer and permissions policies present; `frame-ancestors 'none'` in production |
| C15 | Editing in Neudesk | `npm run build:review && npx --no-install neudesk doctor dist-review` | Nothing failed: every value a page shows can be selected and changed, every section named, every state moves. Each line under Attention looked at |

`npm run verify` runs C1 to C8 in order, with the guard, the consent check and the tests; CI runs them on every pull request. C9 to C15 are yours to run before a merge: CI starts no browser for the pages by itself.

## 2. What to run, by change
| Change | Checks |
|---|---|
| Copy only | C2, C4, C7 |
| One style or token | C1, C4, C9 on the pages it touches, C10 on those pages |
| A component or section | `npm run verify`, C9, C10, C11 if it moves, C12, C15 |
| A page | `npm run verify`, C9, C10 for every frame, C11, C12, C13, C15 |
| Motion | C11 (and interrupted), C9 (reduced motion run) |
| Content model (fields, collections) | `npm run verify`, C15; no Neudesk publish open (`01-workflow.md` section 4) |
| Headers, CSP, third parties | C6, C9, C14; the owner's written OK for any new origin |
| Dependencies | `npm run verify`, C9, C11, C13; `npm audit` |
| A refactor (nothing should change) | Build before and after; `diff -r` of the two `dist` folders finds nothing (Astro's hashed file names included) |

## 3. By hand
- **Keyboard only:** Tab through every page: a visible focus ring on everything usable, in a sensible order, a skip link first, menus and dialogs trap focus and give it back, Escape closes.
- **Screen reader** (VoiceOver on Mac, NVDA on Windows), one pass per template: the headings outline the page, links and buttons say what they do, pictures are described, forms announce their errors, split headlines read once.
- **Zoom to 200%** at 1440: text reflows, nothing is cut off.
- **Reduced motion** (the system setting): everything visible at rest, nothing moving on its own.
- **Real content:** the longest title, a project with one picture and one with many, a missing picture.
- **Browsers:** Chrome, Safari (Mac and iPhone), Firefox.
- **The sizes** of `06-layout-responsive.md` section 6, with screenshots of each page at each.

## 4. Before a pull request merges
- CI green ("Build and code checks").
- The checks for the change (section 2) run, with their results in the pull request.
- Screenshots or a preview for anything a visitor sees; a motion recording for anything that moves.
- `docs/project/progress.md` updated.
- The owner's OK for anything visible.

## 5. Running the browser checks locally
- `npx playwright install chromium` once.
- `npm run build`, then `npm run serve` (serves `dist/` as Cloudflare does, with `_headers`, at `http://localhost:8787`), then `npm run check:pages` in another terminal.
- Screenshots for the owner at `deviceScaleFactor: 2`; for your own checks, 1.
- Don't trust a full-page screenshot for lazy pictures: scroll first.

## 6. When a check fails
Stop. Find the cause (reproduce it, read the output, look at the file and line it names). Fix the cause, not the check. Run it again. If the check itself is wrong, say so to the owner and fix the check in its own commit with the reason.
