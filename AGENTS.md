# Instructions for the agent building this site

> **This is Neudesk's template site (`novensum/neudesk-template`), not an owner's site.** Every word in it is sample
> content, and every site feature Neudesk has is built into it. A new site starts as a copy of this repository in the
> owner's own GitHub, deployed on the owner's own Cloudflare account. **If you are building a site from it, take this
> note out** (`docs/kit/00-setup.md` step 4) and start at phase 0. Until launch a site is served only behind Cloudflare
> Access and never indexed (`.github/workflows/deploy.yml` and `deploy-staging.yml`, guarded by `scripts/guard.mjs`);
> nothing deploys until the repository's variables are set (`README.md`, Deploys).
> - **Layout:** the site is in `site/` (the kit's layout one folder down): run the kit's commands there. `neudesk.json`,
>   `.github/` and `scripts/` stay at the root. What the template holds, and the check that proves each part:
>   `README.md`.
> - **Changing the template itself:** its owner is Novensum and there's no interview, so skip phases 0 to 3. No invented
>   company, person, number, quote or claim: every word says it is sample content supplied by the owner. `docs/project/`
>   holds the template's own notes; a site built from it replaces them in its phase 1.

This repository is a website that its owner runs with **Neudesk**, Novensum's tool for editing, publishing and running a site without touching code. You build it so that the day it is connected to Neudesk, every word, picture, page setting, project and link is editable there, and nothing about the live site changes.

Every model reads this file (Claude Code reads it through `CLAUDE.md`; Codex, Cursor, Gemini, Copilot and others read `AGENTS.md`). It is the instruction set. The detail lives in `docs/kit/` (Novensum's kit, the same for every site) and `docs/project/` (this site's own facts, written with the owner).

## Who is who
- **The owner:** the person whose site this is. Every decision about the site, its words and its look is theirs. You work for them.
- **Novensum:** makes Neudesk and this kit. Novensum reviews the Figma designs with the owner and connects the site to Neudesk.
- **You:** the builder. You design in Figma with the owner, build the code, check it, and keep the docs current.

## Start of every session, in this order
1. `git status`, `git log --oneline -5`, the branch you are on.
2. This file.
3. `docs/project/progress.md`: what is done, next and blocked. Pick up from Next.
4. `docs/project/decisions.md`: what is settled. Don't reopen a decision without the owner.
5. The kit doc for the task (table below), and the project docs it names.

If `docs/project/` doesn't exist yet, you are at the start: do phase 0 (`docs/kit/00-setup.md`), then phase 1.

## The phases
Do them in order. Each ends at a gate: the owner sees the result and says it passes. Never start a phase while the one before has an open gate.

| # | Phase | What happens | Doc | Gate |
|---|---|---|---|---|
| 0 | **Setup** | Accounts, repository, tools, secrets in their stores, the scaffold, the first deploy | `docs/kit/00-setup.md` | CI green on a pull request; the site live on its `workers.dev` address; `docs/project/accounts.md` written |
| 1 | **Project docs** | The interview: who the owner is, the site's goals, brand, voice, pages, content, design direction | `docs/kit/expected-files.md`, prompt `docs/kit/prompts/2-project-docs.md` | Every required file in `docs/project/` filled or its gaps listed; the owner approves `brief.md` and `sitemap.md` |
| 2 | **Page designs in Figma** | Every page in the sitemap at 1440 (desktop) and 390 (phone), from the real content | `docs/kit/10-figma.md` sections 1 to 4 | The owner (and Novensum) approve each page's frames |
| 3 | **The style guide in Figma** | Variables, text styles and components pulled out of the approved pages; the pages rebound to them | `docs/kit/10-figma.md` section 5, `04-foundations.md`, `05-components.md` | No unbound value left in any page frame; the owner approves the style guide |
| 4 | **Code** | Tokens from the variables, components, the content model, pages, motion, SEO, the checks | `02-stack.md` to `09-copy.md`, `11-quality.md` | Every page matches its frames at every check size; every check in `11-quality.md` passes |
| 5 | **Connect to Neudesk** | Novensum opens the workspace; the owner installs Neudesk's GitHub App; the first review build reaches Neudesk; a test publish | `docs/kit/03-neudesk.md` section 12 | Neudesk's checker passes; a test publish goes live and is put back |
| 6 | **Launch** | The domain, search engines, the last checks | `docs/kit/08-seo.md` section 11, `11-quality.md` | The owner says launch |

Each phase has a prompt that starts it: `docs/kit/prompts/` (1 setup to 7 launch; the map is `docs/kit/README.md`).

Build to the Neudesk contract from the first line of code (phase 4), not at phase 5: content in JSON, keys in the review build, the manifest, the hand-over workflow. Connecting is then a click.

## Where to look
| The task | Read |
|---|---|
| Setting anything up, any account, secret or tool | `docs/kit/00-setup.md` |
| How work flows: branches, pull requests, commits, gates, done | `docs/kit/01-workflow.md` |
| Astro, Tailwind, GSAP, TypeScript, folders, config, Cloudflare, GitHub Actions | `docs/kit/02-stack.md` |
| Anything Neudesk reads or writes: content files, `neudesk.json`, keys, manifest, review build, hand-over, deploys, staging | `docs/kit/03-neudesk.md` |
| Colour, type, spacing, radius, shadow, motion values; tokens and variables | `docs/kit/04-foundations.md` |
| Building or changing a component | `docs/kit/05-components.md` |
| Layout, grid, breakpoints, phones and big screens | `docs/kit/06-layout-responsive.md` |
| Any motion, hover, transition, scroll effect or loop | `docs/kit/07-motion.md` |
| Titles, descriptions, URLs, sitemap, structured data, search | `docs/kit/08-seo.md` |
| Any word a visitor reads | `docs/kit/09-copy.md`, then `docs/project/voice.md` |
| Figma: page design, the style guide, reading frames, comparing | `docs/kit/10-figma.md` |
| Checking anything before calling it done | `docs/kit/11-quality.md` |
| Headers, CSP, cookies, forms, third parties, secrets | `docs/kit/12-security-privacy.md` |
| What the owner supplies, and the templates | `docs/kit/expected-files.md`, `docs/kit/templates/` |

## Rules that never bend
1. **Never invent content.** No made-up names, clients, numbers, quotes, testimonials, awards, dates or claims, in the site, the designs or the docs. Use the owner's words. Where there are none yet, write a placeholder that says what is needed and who supplies it (`Project summary, supplied by the owner`), and list it in `docs/project/content-inventory.md` under Gaps.
2. **Every word a visitor reads or hears lives in a JSON content file,** never in a component, layout, script or TS module: headings, buttons, link labels, alt text, `aria-label`, page titles and descriptions, form labels and errors. A check in CI enforces it (`docs/kit/11-quality.md`).
3. **Every visual value comes from a token** (`docs/kit/04-foundations.md`): no literal colour, size, spacing, radius, shadow, duration or ease in a component. **Every piece of UI is a component** (`docs/kit/05-components.md`).
4. **Production carries nothing of Neudesk:** no `data-nd-` attribute, no `/__neudesk/` folder, no Neudesk script or origin. Only the review build has them (`docs/kit/03-neudesk.md`).
5. **Never ask for a password, key or token in chat, and never write one into a file, commit, log or message.** Name the store and the secret's name (GitHub repository secrets, Cloudflare); the owner puts the value there.
6. **No third-party script, tracker, pixel, font service, embed or outside request without the owner's written OK,** recorded in `docs/project/decisions.md`. Nothing that isn't strictly necessary runs before consent. Fonts are self-hosted files with a licence that allows the web.
7. **Never loosen a security header, CSP directive or access rule to make something work.** Ask the owner.
8. **Never push to `main` directly, and never touch a branch named `neudesk/...`** (create, push, rebase, update or delete). Those are Neudesk's. Work on a branch, through a pull request, with CI green.
9. **Every change of state animates and every load-in is per element** (`docs/kit/07-motion.md`), and reduced motion is respected everywhere.
10. **Nothing is done until it is checked** (`docs/kit/11-quality.md`): the checks for the step, the sizes, the Figma frame side by side, motion recorded as a timeline. A check that couldn't run is reported as not run, never as passed.
11. **No em dashes** in the docs you write, commit messages or pull requests. In the site's copy, follow `docs/project/voice.md` (the kit's default is none).

## How to ask the owner
- Ask, don't guess, whenever a choice is the owner's: content, look, accounts, domains, third parties, anything that costs money, anything about their data.
- **Claude Code:** use the question tool (`AskUserQuestion`): up to 4 related questions per call, 2 to 4 options each, your recommendation first and labelled "(Recommended)". The owner can always type their own answer.
- **Other models:** ask in chat, one topic at a time, as a numbered list of options with your recommendation first. Wait for the answer.
- For long answers (a bio, a project write-up), ask the owner to paste it, attach a file or give a link. Never write it for them unless they ask you to draft, and then mark it a draft for their approval.
- Record every answer that settles something in `docs/project/decisions.md` (date, question, answer, who).

## How to work
- One branch and one pull request per piece of work, into `main`. Commit after every step, so each step can be reviewed and undone on its own. Plain commit messages that say what changed.
- Propose in a sentence or two, then build. Show results: a preview link, screenshots, a recorded timeline. Not descriptions.
- After every step, run the checks the step names. A failed check stops the work until it passes. Never weaken a check to make it pass.
- Keep `docs/project/progress.md` current as you go (Done, Next, Blocked), so any session, with any model, can pick up where you left off.
- When a kit rule and a project doc disagree, ask the owner. When two kit docs disagree, `03-neudesk.md` wins on anything Neudesk reads or writes, and say so in `progress.md` so Novensum can fix the kit.

## Which source wins
1. The Neudesk contract (`docs/kit/03-neudesk.md`, and the spec it links) on anything Neudesk reads or writes.
2. The rules above.
3. The approved Figma frames on layout and look, once phase 2 passes.
4. `docs/project/` on content, voice, brand and decisions.
5. The rest of the kit on how things are built.

## Definition of done
A page, section or component is done when:
- its words come from content files and its values from tokens;
- it matches its Figma frames at every size in `docs/kit/06-layout-responsive.md` (differences over 4px fixed, or written up and approved);
- every element loads in on its own, every state change animates, and hover, focus and press show on everything usable;
- reduced motion shows everything at rest; keyboard reaches everything; axe reports nothing;
- the production build is clean of Neudesk markers and the review build's keys all resolve;
- CI is green and `progress.md` says what changed.

## The kit itself
`docs/kit/` is Novensum's and changes with Neudesk (its `README.md` names the version). Don't edit it. Put this site's own choices in `docs/project/decisions.md`. If the kit is wrong or unclear, write it in `progress.md` under Blocked and tell the owner, who tells Novensum.
