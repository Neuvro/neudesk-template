# Cloudflare steps

Run by the deploy workflows (`.github/workflows/deploy.yml`, `deploy-staging.yml`) on the site's own Cloudflare
account, after the guard (`scripts/guard.mjs`). The steps are Neudesk's published code, `@neudesk-app/cli` (pinned in
`site/package.json`), run from `site/` after `npm ci`; the site carries no copy of them.

| Step | What | Run by |
|---|---|---|
| `npx --no-install neudesk access` | Puts each Worker named in `WORKERS` behind Cloudflare Access (an app attached to the Worker, the reviewers' policy, Cloudflare's emailed code as the only login unless `ACCESS_LOGIN_METHOD` says otherwise) and prints each app's audience tag for the deploy step. Idempotent. | both deploys |
| `npx --no-install neudesk d1 <config> <deploy config>` | Finds each D1 database a Worker config names, or creates it in the EU jurisdiction with read replication off, and writes a deploy copy of the config with the real id. Stops on a database outside the EU or with replicas. | both deploys |
| `npx --no-install neudesk domain <config>` | Connects the domain an owner typed in Neudesk (`.neudesk/domain.json`, which only Neudesk writes) through a small Pages project. Does nothing while the file names none, and never opens a site behind Access. | production's deploy |

## Secrets and variables
| Name | Kind | What |
|---|---|---|
| `CLOUDFLARE_API_TOKEN` | repository secret | Workers Scripts, D1 and Access edit on the site's account, and Cloudflare Pages edit once a domain is typed in Neudesk |
| `ACCESS_ALLOWED_EMAILS` | repository secret | who may open the site before launch, comma-separated |
| `CLOUDFLARE_ACCOUNT_ID` | repository variable | the site's account; the deploys run only once it is set |
| `ACCESS_TEAM_DOMAIN` | repository variable | the account's Zero Trust team domain (`<team>.cloudflareaccess.com`) |
| `ACCESS_LOGIN_METHOD` | repository variable, optional | the one login method in front of the site (default `onetimepin`) |
| `LIVE_URL`, `STAGING_URL` | repository variables | the production and staging addresses GitHub records with each deploy |

Logs are redacted: no email address and no 32-character id is printed.
