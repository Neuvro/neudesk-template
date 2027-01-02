# 00. Setup: the first task

Everything the site needs before any design or code: the accounts, the repository, the tools, the secrets in their stores, the starter, and a first deploy. The owner does the parts that need their accounts and their passwords; you do the rest and check each step.

The prompt that starts this: `docs/kit/prompts/1-setup.md`.

## Rules for this task
- **Never ask for, see, type or store a password, API token or key.** When a step needs one, tell the owner exactly where to put it (the page, the field, the secret's name) and wait for them to say it's done. If a command would make the owner type a secret into your terminal, don't run it: give them the web page instead.
- **Ask before anything that costs money** (a paid plan, a domain) and before creating anything in the owner's accounts.
- **Write down what exists, never the secret values:** `docs/project/accounts.md` (template: `docs/kit/templates/accounts.md`).
- Do the steps in order and run each step's check. A step that can't be done yet goes in `docs/project/progress.md` under Blocked, with what it waits for.

## What the owner needs before starting
| Thing | Why | Cost |
|---|---|---|
| A computer with Node 22.23.5 (22.23.4 or later: Astro refuses older), git and a terminal | Builds and checks run locally too | Free |
| A GitHub account with two-factor sign-in on | The site's code, history, checks and deploys | Free (Pro, $4 a month, only for a private repository: step 2) |
| A Cloudflare account with two-factor sign-in on | Hosts the live site (Workers, static files) | Free plan is enough for a static site |
| A Figma account | The page designs and the style guide (phases 2 and 3) | The Figma MCP server's limits depend on the plan and seat: check Figma's current terms and note them |
| Claude Code, or another coding agent | You | The owner's own |
| A domain (can wait until launch) | The live address | The registrar's price |
| An invitation to Neudesk from Novensum | Editing and publishing once connected (phase 5) | As agreed with Novensum |

Neudesk hosts nothing and needs no key from the site: the live site runs on the owner's own Cloudflare account and the code lives in the owner's own GitHub. Neudesk is connected at phase 5 through its GitHub App.

## Step 1. Ask the setup questions
Use the question tool (AGENTS.md, How to ask the owner). Record each answer in `docs/project/accounts.md` and `docs/project/decisions.md`.
1. **The site's short name** (lowercase letters, digits and hyphens): the repository's and the Worker's name. Recommend their name or brand, for example `jane-doe-site`.
2. **Where the repository lives:** their personal GitHub account (recommended for a one-person site) or an organization they own.
3. **Public or private repository:**
   - **Public (recommended for a portfolio):** everything below works on GitHub Free (branch rules, deployment records, secret scanning). The code and content are visible to anyone, as the live site is anyway. Font files may be committed only if their licence allows it (open licences such as OFL do).
   - **Private on GitHub Pro:** the same, private.
   - **Private on GitHub Free:** works, but GitHub doesn't enforce branch rules and doesn't record environments there, so the deploy must report itself (`docs/kit/03-neudesk.md` section 9.2) and the rules in step 2 are a written promise, not enforced.
4. **The live domain**, if they have one now (else at launch). Until then the site lives at `https://<name>.<subdomain>.workers.dev`.
5. **Which coding agents** they will use (Claude Code, others): `AGENTS.md` serves every model; `CLAUDE.md` adds Claude Code's notes.

## Step 2. The GitHub repository
1. The owner signs in to the GitHub CLI in their own terminal (`gh auth login`, in the browser). Never paste a token.
2. Create the repository (yours to run, once they confirm the name and visibility):
   ```bash
   gh repo create <owner>/<name> --public --clone
   ```
   (`--private` instead, if step 1 said so.)
3. Settings (the owner can click them, or you run them with their `gh` sign-in):
   - Pull requests: allow **squash merging** (required: Neudesk merges its publishes with squash); turn on "Automatically delete head branches".
   - Actions, General: workflow permissions **read repository contents** only; "Allow GitHub Actions to create and approve pull requests" **off**.
   - Advanced Security (Code security): Dependabot alerts and security updates **on**; secret scanning and push protection **on** where the plan offers them.
4. **Protect `main` with a ruleset** (after step 9's first CI run, so the check name exists):
   ```bash
   gh api -X POST repos/<owner>/<name>/rulesets --input - <<'JSON'
   {
     "name": "main",
     "target": "branch",
     "enforcement": "active",
     "conditions": { "ref_name": { "include": ["~DEFAULT_BRANCH"], "exclude": [] } },
     "rules": [
       { "type": "deletion" },
       { "type": "non_fast_forward" },
       { "type": "pull_request", "parameters": { "required_approving_review_count": 0, "dismiss_stale_reviews_on_push": false, "require_code_owner_review": false, "require_last_push_approval": false, "required_review_thread_resolution": false } },
       { "type": "required_status_checks", "parameters": { "strict_required_status_checks_policy": false, "required_status_checks": [{ "context": "Build and code checks" }] } }
     ]
   }
   JSON
   ```
   - No bypass list: nobody, Neudesk's app included, skips the rules.
   - Once the site is connected to Neudesk, `neudesk/endorsement` from Neudesk's app joins this ruleset's required checks (`03-neudesk.md` section 12, step 9); Neudesk checks the whole ruleset (its Production protection).
   - "Require branches to be up to date" stays **off** (`strict_required_status_checks_policy: false`): with it on, every Neudesk publish made while `main` moved would stop as behind.
- **Check:** `gh api repos/<owner>/<name> --jq '{allow_squash_merge, delete_branch_on_merge, visibility}'` shows squash `true`; after step 4 of this list, `gh api repos/<owner>/<name>/rulesets` lists `main`.

## Step 3. Local tools
1. Node 22.23.5, the version `.nvmrc` names (`nvm install` reads it): `node --version` says v22.23.4 or later. Astro refuses an older Node, and CI uses exactly `.nvmrc`'s.
2. Git with the owner's name and email for their own commits (`git config user.name`, `git config user.email`). Commits are the owner's.
3. GitHub CLI: `gh --version`, signed in (step 2).
4. Nothing else globally: Astro, Wrangler, Playwright and Lighthouse come with the project (`npm ci`).
- **Check:** each command answers.

## Step 4. The starter: a copy of Novensum's template site
The site starts as a copy of Novensum's template site, `novensum/neudesk-template` (public, MIT): Astro, Tailwind, GSAP, the token system, the content loaders and schemas, Neudesk's keys and manifest, the cookie banner and its consent file, two regions, a sample form, a redirects file, a downloads folder, the staging gate, the security headers, the checks and the five workflows. Its `README.md` says where each part is and which check proves it. The site is in `site/`. Every word in it is sample content, which phases 1 to 4 replace.
1. **Get the template.** `git clone --depth 1 https://github.com/novensum/neudesk-template ../template`, then copy everything but its `.git` folder into the repository's root (`rsync -a --exclude .git ../template/ .`). Note the template's commit in `docs/project/accounts.md` (`git -C ../template rev-parse HEAD`): it says which kit the site started from. Then delete `../template`. If this folder already is the template's own clone (prompt 1), delete its `.git` folder after noting the commit, and make the repository from what is left.
2. **Make it the owner's**, in one commit:
   - take the template's note (the quoted block under the first heading) out of `AGENTS.md` and `CLAUDE.md`, and rewrite the opening of `README.md` for the site (keep its tables: they are this site's map until phase 4 changes them);
   - the site's short name (step 1) for the template's: the Worker's `name` and its databases' names in `site/wrangler.production.jsonc`, the same with `-staging` in `site/wrangler.staging.jsonc`, `name` in `site/package.json` (then `npm install --package-lock-only` in `site/`), and the Workers' row in `README.md`;
   - the rate limits' numbers: every `namespace_id` in the two Worker files, each a number no other site on the owner's Cloudflare account has (a limit is counted per number for the whole account, so two sites with the template's numbers would block each other's visitors). The guard refuses the template's own;
   - Novensum's weekly job, which is the template's: delete `.github/workflows/weekly-packages.yml`, `scripts/weekly-packages.mjs` and `scripts/weekly-packages.test.mjs`, and its words in `README.md`;
   - the newest Neudesk packages, if npm has newer ones than `site/package.json`: `npm outdated` in `site/` lists them, and Neudesk's site guide, `upgrade.md`, says how to install them and what each asks of a site;
   - the live address: `site` in `site/astro.config.mjs`, and the addresses in `site/public/robots.txt` and `site/public/llms.txt`, to the domain from step 1, or `https://<name>.<subdomain>.workers.dev` until launch (the subdomain is step 5's);
   - `LICENSE` is the template's (MIT). Move it into `docs/kit/`, beside the docs it covers, and give the site's own content no licence unless the owner wants one;
   - `docs/project/` stays as the template's sample notes until phase 1 replaces it.
3. In `site/`: `npm ci` (the lockfile is committed), then `npx playwright install chromium` (the browser for the checks). Where a Chromium is already there and none may be downloaded, name it instead: `CHROMIUM_PATH=/path/to/chromium` before each command.
4. In `site/`: `npm run verify`: every check, both builds, Neudesk's pre-check, the consent check and the hand-over dry run.
5. Work on a branch: `git switch -c setup`, commit, push, open a pull request (`gh pr create`).
- **Check:** `grep -rlnE 'nd-template|neudesk-template' --exclude-dir=node_modules --exclude-dir=kit --exclude-dir=project .` lists nothing (the kit names the template it came from; `docs/project/` is phase 1's); `npm run verify` ends with "Dry run: within the limits"; the pull request's CI job "Build and code checks" is green.

## Step 5. Cloudflare
1. The owner's account, two-factor sign-in on. In Workers and Pages, the owner picks their `workers.dev` subdomain (once per account).
2. **Zero Trust:** the owner opens Zero Trust once on the account and picks its team name; the team domain is `<team>.cloudflareaccess.com`. The deploys put each Worker behind Access with it (`neudesk access`, from `@neudesk-app/cli`).
3. **The API token** (the owner makes it; you never see it): Cloudflare dashboard, My Profile, API Tokens, Create Token, **Create Custom Token**, account permissions **Workers Scripts: Edit**, **D1: Edit**, **Access: Apps and Policies: Edit**, **Access: Organizations, Identity Providers, and Groups: Read**, **Cloudflare Pages: Edit** (for the domain the owner later types in Neudesk; without it the deploy still works and says `key_cannot`). Account resources: only their account. Name it `github-deploy-<name>`.
4. The owner adds the **secrets** to GitHub, never to chat: the repository's Settings, Secrets and variables, Actions, **New repository secret**:
   - `CLOUDFLARE_API_TOKEN`: the token;
   - `ACCESS_ALLOWED_EMAILS`: who may open the site before launch, comma-separated (the owner, and Novensum's reviewers if they review).
5. Repository **variables** (not secrets; the owner or you with `gh variable set`):
   - `CLOUDFLARE_ACCOUNT_ID`: the account's id (the dashboard's Workers and Pages overview shows it). Nothing deploys until it is set.
   - `ACCESS_TEAM_DOMAIN`: the team domain from 5.2.
   - `LIVE_URL`: the live address (step 4.2); `STAGING_URL`: the staging Worker's address (`https://<name>-staging.<subdomain>.workers.dev`).
   - `ACCESS_LOGIN_METHOD`, optional: the one login method in front of the site (default Cloudflare's emailed code).
   - The template's `scripts/cloudflare/README.md` is the full list.
6. **The staging environment:** the repository's Settings, Environments, New environment `staging`, Deployment branches: only `neudesk/staging`. The staging deploy (`deploy-staging.yml`) runs on that branch once Neudesk writes it (phase 5).
7. The Worker's name: `name` in `site/wrangler.production.jsonc`, the site's short name (step 4.2).
8. **Before launch, the address stays private:** each deploy puts its Worker behind Access for `ACCESS_ALLOWED_EMAILS` and makes its databases in the EU, and the guard (`scripts/guard.mjs`) stops a deploy that would be public or indexed. Sample content and unfinished pages never reach search engines. Access comes off at launch (`docs/kit/08-seo.md` section 11).
- **Check:** `gh secret list` shows `CLOUDFLARE_API_TOKEN` and `ACCESS_ALLOWED_EMAILS` (the names only); `gh variable list` shows `CLOUDFLARE_ACCOUNT_ID`, `ACCESS_TEAM_DOMAIN`, `LIVE_URL` and `STAGING_URL`.

## Step 6. Figma and the Figma MCP server
1. The owner makes a Figma file for the site (name: the site's name) and shares it with edit access with Novensum for the design reviews. Record its file key (the part after `/design/` in its address) in `accounts.md`.
2. Connect the official Figma MCP server to the agent:
   - **Claude Code:** `claude mcp add --transport http figma https://mcp.figma.com/mcp`, then `/mcp` in Claude Code and sign in to Figma in the browser. If Figma's own Claude Code plugin is offered, install it too (it brings the skills `figma-use`, `figma-design-to-code`, `figma-generate-library`).
   - **Other agents:** add the same server address (`https://mcp.figma.com/mcp`) in the agent's MCP settings, as its documentation says, and sign in.
3. Lay out the file's pages as `docs/kit/10-figma.md` section 1 says (you can do this through the MCP once connected).
- **Check:** through the MCP, read the file's pages (its metadata) and take one screenshot. Note the plan's MCP limits in `accounts.md`.

## Step 7. Neudesk
Nothing to install now, and no Neudesk secret ever.
1. Novensum makes the owner's Neudesk workspace and invites the owner by email. The owner accepts and sets up two-step sign-in. Record the workspace's address in `accounts.md`.
2. The site's Neudesk origin is `https://next.neudesk.app`. The starter already names it (the workflows' `NEUDESK_ORIGIN`).
3. The review-build workflow runs from the first push and passes, sending nothing, until Neudesk knows the repository (phase 5); Neudesk then asks for the first build itself.
- **Check:** the owner can sign in to Neudesk (or `progress.md` says the invitation is waiting on Novensum).

## Step 8. Other services
None now. Anything the site will use (a form destination, analytics, a newsletter, embeds) is decided in phase 1 (`docs/project/integrations.md`) with the owner's written OK, then set up with its own secret in its own store (`docs/kit/12-security-privacy.md`).

## Step 9. The first deploy
1. Merge the setup pull request once CI is green (squash). The **Deploy** workflow runs on `main`. The very first run makes the Worker, attaches Access to it and deploys it once more with that, all in the same run. A warning in the run that Access isn't on yet means the site refuses everyone (403): check the secret `ACCESS_ALLOWED_EMAILS`, then run it again. Staging's first deploy is the same. Both workflows deploy only their own branch, `main` and `neudesk/staging`, whichever one Run workflow is started from.
2. Add the ruleset (step 2.4) now that the check "Build and code checks" has run once.
3. Open `LIVE_URL`: Access asks for an allowed email first (step 5.8).
- **Check:**
  - the Deploy run is green and the site answers at `LIVE_URL` (through Access);
  - GitHub recorded the deployment: `gh api repos/<owner>/<name>/deployments --jq '.[0] | {environment, sha}'` shows `production` and the merged commit, and `gh api repos/<owner>/<name>/deployments/<id>/statuses --jq '.[0] | {state, environment_url}'` shows `success` and the address. (Private on GitHub Free: see `03-neudesk.md` section 9.2 first.)
  - `curl -sI <LIVE_URL>` (or the browser's network panel once signed in to Access) shows the security headers and `frame-ancestors 'none'`.

## Step 10. Write it down and close the gate
1. `docs/project/accounts.md`: every account, who owns it, plan, the Worker's name, the repository, the Figma file key, the Neudesk workspace, each secret's **name** and store, each variable.
2. `docs/project/progress.md`: setup done, next is phase 1.
3. Tell the owner what was set up, what each check showed, and anything blocked. The gate passes when CI is green, the site is live at its `workers.dev` address behind Access, and `accounts.md` is written.
