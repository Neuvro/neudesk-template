# 01. How the work flows

The phases are in `AGENTS.md`. This file says how each piece of work moves, from a proposal to merged, and what each phase hands to the next.

## 1. One piece of work
1. **Read** what the task needs (`AGENTS.md`, Where to look) and `docs/project/progress.md`.
2. **Investigate before changing:** read the code, the Figma frame, the content. A bug is reproduced before it is fixed; never guess at a cause.
3. **Propose** in one or two sentences what you'll do. A real choice goes to the owner through the question tool.
4. **Branch** from the latest `main`: `git switch main && git pull && git switch -c <short-name>`. Never a branch under `neudesk/`.
5. **Build in steps.** After each step, run its checks (`docs/kit/11-quality.md`) and commit. One step, one commit, a plain message saying what changed and why.
6. **Pull request** into `main` (`gh pr create`), its description: what changed, the checks and their results, screenshots or a preview, anything not checked and why.
7. **CI green,** then the owner looks (anything a visitor sees) and the pull request is merged with squash. Docs, checks and tooling with no visible change merge on green CI; tell the owner what merged.
8. **Update** `docs/project/progress.md` (Done, Next, Blocked) in the same pull request.

One pull request open at a time is the default: it keeps the owner's review and Neudesk's publishes simple.

## 2. What each phase hands on
| Phase | Hands to the next |
|---|---|
| 0 Setup | `docs/project/accounts.md`; a green CI; a live `workers.dev` address |
| 1 Project docs | Every file in `docs/kit/expected-files.md`, approved; the gaps listed with who supplies each |
| 2 Page designs | Approved desktop (1440) and phone (390) frames for every page in `sitemap.md`, named as `10-figma.md` says; their status in `docs/project/figma.md` |
| 3 Style guide | Figma variables, text styles and components, every page frame bound to them; `design/tokens.json` exported; the component list in `docs/project/figma.md` |
| 4 Code | Every page built from the frames, the content in JSON, every check passing; a frame-to-page comparison recorded per page |
| 5 Connect | Neudesk's checker passing, a test publish live and put back (`03-neudesk.md` section 12) |
| 6 Launch | The domain live, Access off, search engines told, the launch checks recorded |

## 3. Gates
- A gate is the owner's yes, in words, recorded in `docs/project/decisions.md` with the date.
- Show the evidence with the request: screenshots at the check sizes, the preview address, the recorded motion, the check output.
- Novensum reviews the designs at phases 2 and 3 with the owner. Ask the owner to share the frames with Novensum when a page is ready for review.
- A change to an approved frame after its gate goes back through the owner (and is noted in `figma.md`).

## 4. When the site is connected to Neudesk (phase 5 onwards)
The owner's edits arrive as Neudesk's own pull requests (`neudesk/p<number>`) and branches. Before any change in the repository:
1. Read `neudesk.json` (the content root, the files, collections, locks, the workflow's path).
2. List Neudesk's open publishes: `gh pr list --state open --json number,headRefName,title --jq '.[] | select(.headRefName | startswith("neudesk/"))'`.
3. While one is open, don't rename or move content fields, reorder lists, reformat content files, or change a value it changes. Wait for it to merge, or tell the owner.
4. Words are changed in Neudesk by the owner. Change them in the repository only when asked, in the source file, keeping its formatting.
5. Never push to, rebase, update or delete a `neudesk/` branch, and never turn off a required check so something merges.

## 5. Keeping the docs alive
- `docs/project/progress.md`: Done (with dates), Next (in order), Blocked (what, waiting on whom). Update it before a long task and before stopping.
- `docs/project/decisions.md`: every settled question, so no session asks it again.
- `docs/project/figma.md`: each page's design, style guide and build status, and each comparison.
- `docs/project/content-inventory.md`: every piece of content, where it lives, and the gaps.
- A kit problem (wrong, unclear, out of date): `progress.md`, Blocked, and tell the owner.

## 6. Working with more than one agent or model
- Every model reads `AGENTS.md`; Claude Code also reads `CLAUDE.md`.
- At most three agents at once, each on its own branch or worktree, each committing after every step, and never two on the same files.
- A new session, of any model, starts from `progress.md`. Write it as if for a stranger.
