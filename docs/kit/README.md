# The Neudesk site kit

Novensum's kit for building a website that runs on Neudesk: the instruction set for the builder (a person or an AI agent), the rules, the best practices, the templates for the site's own docs, the prompts that start each phase, and a working starter.

**Version:** Dec 31 2026, for Neudesk site contract version 1. What changed since, and what a site already built does about it, is in Neudesk's site guide, `changelog.md`; how to take a newer kit and newer packages, `upgrade.md`.

Don't edit the kit. This site's own choices go in `docs/project/`; problems with the kit go in `docs/project/progress.md` for Novensum.

## Where the kit lives
This folder is the kit's one copy. Novensum keeps it here, in its public template site `novensum/neudesk-template`, and Neudesk's
site guide links to it; a site built from the template carries the copy it started from, and takes a newer one by
copying this folder again (the guide's changelog says when and what changed).

## How these docs name things
The site is one folder down, in `site/`: run every command there, and read a path in these docs as inside it (`src/content/`, `design/tokens.json`, `wrangler.production.jsonc`). Three things stay at the repository's root: `neudesk.json`, `.github/` and `scripts/` (the deploys' guard); `docs/` is there too. The root `README.md` says where every part is and which check proves it. "The starter" is this repository as you copied it.

A site built from the template makes the edits in `00-setup.md` step 4.

## How it's organised
```
AGENTS.md                     The instruction set. Every model reads it first.
CLAUDE.md                     Claude Code's entry: imports AGENTS.md, adds Claude Code notes.
neudesk.json                  Neudesk's contract file.
docs/
  kit/                        Novensum's kit (this folder). The same for every site.
    README.md                 This map.
    00-setup.md               Phase 0: accounts, repository, tools, secrets, the starter, the first deploy.
    01-workflow.md            How work flows: branches, pull requests, gates, sessions, Neudesk's publishes.
    02-stack.md               Astro, Tailwind, GSAP, Lenis, TypeScript, Zod, Cloudflare Workers, GitHub Actions.
    03-neudesk.md             Building for Neudesk: content, neudesk.json, keys, manifest, review build, hand-over,
                              deploys, staging, connecting.
    04-foundations.md         Tokens and variables: colour, type, spacing, radius, shadow, layout, motion.
    05-components.md          Atoms, sections, the site frame; states; the live style guide page.
    06-layout-responsive.md   Frames, grid, breakpoints, phones to 4K, desktop-to-phone conversion, check sizes.
    07-motion.md              Interactions and animation: the bar, timing, GSAP patterns, proving motion.
    08-seo.md                 Titles, addresses, sitemap, structured data, speed, launch.
    09-copy.md                Copywriting: rules, house defaults, patterns, microcopy, alt text.
    10-figma.md               The Figma file, page designs, the style guide, the MCP, comparing frames and pages.
    11-quality.md             Every check, what to run when, by hand, before merging.
    12-security-privacy.md    Headers, secrets, accounts, Actions, dependencies, third parties, consent, forms.
    expected-files.md         What the owner supplies: the project docs and the material.
    templates/                The project docs' templates (copied into docs/project/ by the interview).
    prompts/                  Copy-paste prompts that start each phase (1 setup to 7 launch).
  project/                    This site's own docs (written in phase 1, kept current).
site/                         The site: every folder in 02-stack.md section 3.
scripts/, .github/            The deploys' guard; CI, the deploys and the hand-over to Neudesk.
```

## The phases and their prompts
| Phase | Prompt | Main docs |
|---|---|---|
| 0 Setup | `prompts/1-setup.md` | `00-setup.md`, `02-stack.md` |
| 1 Project docs | `prompts/2-project-docs.md` | `expected-files.md`, `templates/`, `09-copy.md` |
| 2 Page designs in Figma | `prompts/3-figma-pages.md` | `10-figma.md` (1 to 4), `06-layout-responsive.md`, `07-motion.md` |
| 3 Style guide in Figma | `prompts/4-style-guide.md` | `10-figma.md` (5), `04-foundations.md`, `05-components.md` |
| 4 Build | `prompts/5-build.md` | `02-stack.md` to `09-copy.md`, `11-quality.md`, `12-security-privacy.md` |
| 5 Connect to Neudesk | `prompts/6-connect.md` | `03-neudesk.md` (12) |
| 6 Launch | `prompts/7-launch.md` | `08-seo.md` (11), `11-quality.md` |

## Reading order for a new builder
1. `AGENTS.md`.
2. This file.
3. `01-workflow.md`.
4. `03-neudesk.md` sections 1 to 3 (what Neudesk needs, in one sitting).
5. The docs for the phase you're in (table above).

## For other models
Everything is plain Markdown and plain commands. `AGENTS.md` is the convention most coding agents read (Codex, Cursor, Gemini CLI when configured to, GitHub Copilot's agent); Claude Code reads `CLAUDE.md`, which imports it. Where the docs say "the question tool", a model without one asks in chat, one topic at a time, as numbered options with its recommendation first.
