# Accounts
Last changed: Dec 22 2026

Names only; no secret's value is ever written here.

| Account | Owner | Names |
|---|---|---|
| GitHub | Novensum | `novensum/neudesk-template` |
| Cloudflare | Not set up | Workers `nd-template`, `nd-template-staging`; D1 `nd-template-consent`, `nd-template-staging-consent`, `nd-template-staging-gate`; Access in front of both, once the deploys run (`README.md`, Deploys) |
| Neudesk | Not connected | The hand-over runs and sends nothing until it is |

| Secret or variable | Store |
|---|---|
| `CLOUDFLARE_API_TOKEN`, `ACCESS_ALLOWED_EMAILS` | GitHub repository secrets (the deploy workflows) |
| `CLOUDFLARE_ACCOUNT_ID`, `ACCESS_TEAM_DOMAIN`, `LIVE_URL`, `STAGING_URL` | GitHub repository variables |
