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

@AGENTS.md

## Claude Code notes
- Questions to the owner go through `AskUserQuestion` (AGENTS.md, How to ask the owner).
- Figma: use the official Figma MCP server (`docs/kit/00-setup.md` step 6). Follow its own instructions: start a session on the file key, and load its skills before writing (`figma-use` before any `use_figma` call, `figma-design-to-code` before `get_design_context`, `figma-generate-library` for the style guide).
- Browser checks use Playwright (`docs/kit/11-quality.md`). Screenshots for the owner at `deviceScaleFactor: 2`.
- Subagents: at most three at once, each on its own branch or worktree, each committing after every step.
- Keep `docs/project/progress.md` current before a long task and before you stop, so a resumed or compacted session picks up cleanly.
