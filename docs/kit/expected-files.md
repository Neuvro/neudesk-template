# What the owner supplies: the project docs

The kit (`docs/kit/`) is the same for every site. These files are this site's own: who the owner is, what the site is for, how it looks and sounds, and every piece of content. They live in `docs/project/`, start from `docs/kit/templates/`, and are written in phase 1 through the interview (`docs/kit/prompts/2-project-docs.md`), then kept current for the life of the site.

Rules for every file:
- The owner's facts and words only. Where an answer isn't known yet, write `Open:` and what is needed, and list it in `content-inventory.md`, Gaps.
- No secrets, ever (`accounts.md` names secrets, never their values).
- No em dashes; plain words.
- Each file starts with the date it was last changed.

## The files
| File | What it holds | Needed before | Gate |
|---|---|---|---|
| `brief.md` | Who the owner is, what they do, who the site is for, what a visitor should do, what success looks like, the scope, the live domain, the timeline | Phase 2 | Owner approves |
| `sitemap.md` | Every page: its address, purpose, sections in order; the navigation and footer; the collections (projects, writing) and their fields; the 404 | Phase 2 | Owner approves |
| `content-inventory.md` | Every piece of content (words, pictures, files) per page and per project: where it comes from, its status, who supplies it; the Gaps list | Phase 2 (filled as content arrives) | Every page's content approved before its build is signed off |
| `voice.md` | How the owner sounds: person (I, we, they), tone, words they use and avoid, spelling region, button and link conventions, examples they like | Phase 2 | Owner approves |
| `brand.md` | Name and how it's written, logo files, colours they own, typefaces with their licences, photography and illustration style, what to never do | Phase 2 | Owner approves |
| `design-direction.md` | References and why, the feel (density, contrast, scale, light or dark), layout ideas, motion appetite and signature interactions, accessibility needs, what they dislike | Phase 2 | Owner approves |
| `seo.md` | The terms people would search to find them, their location if it matters, name variants, profiles for `sameAs`, any earlier site and its addresses to redirect, Search Console ownership | Phase 4 | Owner confirms |
| `integrations.md` | Contact method (a `mailto:` link or a form and its destination), analytics wishes, newsletter, embeds, any third party, each with the owner's written OK or No | Phase 4 | Every third party approved in writing, or none |
| `accounts.md` | Every account (GitHub, Cloudflare, Figma, the registrar, Neudesk): who owns it, the plan, the names (repository, Workers, file key, workspace), each secret's name and store, each repository variable | Phase 0 | Written in setup |
| `figma.md` | The Figma file's key, each page's frames and status (designed, approved, in the style guide, built, compared), the component list, every comparison and every agreed difference | Phase 2 | Kept current |
| `decisions.md` | Every settled question: date, the question, the answer, who | Phase 0 | Kept current |
| `progress.md` | Done (with dates), Next (in order), Blocked (what, waiting on whom) | Phase 0 | Kept current |

## The material the owner hands over
Not docs, but the interview asks for each and `content-inventory.md` tracks them:
| Material | Form | Notes |
|---|---|---|
| Logo | SVG (and PNG if that's all there is) | Every version they use (full, mark, light on dark) |
| Their photo, if they want one | The largest original | With the photographer's credit if needed |
| Each project's pictures | The largest originals, in order, with a caption each | Confirm they may show the work (client permission) |
| Each project's facts | Client (if allowed), year, role, team, brief, approach, outcome, links | Their words; drafts only if asked |
| Bio and about text | Their words | Short and long versions if they have them |
| Services or what they offer | Their words | Only what they actually offer |
| Testimonials | The exact quote, the person's name, role and company, and their OK to publish | Approved quotes only |
| Clients, awards, press, talks | Names, years, links | Only what's real and allowed |
| CV | PDF, if they want it downloadable | Goes into the media folder |
| Social and professional profiles | Addresses | Only accounts that are theirs and active |
| Fonts | The files and the licence | Web use allowed; repository use too if the repository is public |
| Contact | The address to show, the way they want to be contacted | An email shown on the site is public |
| References | Links or screenshots of sites, work or styles they like, and why | For `design-direction.md` |

## After phase 1
- Content arrives over time: each item is moved from Gaps to Supplied in `content-inventory.md`, then placed in its JSON file when its page is built.
- Any later change to these files that affects the design or build goes into `progress.md` as work to do.
