# Accounts
Last changed: <date>

Never a password, token or key here: names and places only.

| Account | Owner | Plan | Two-step on | Who else has access |
|---|---|---|---|---|
| GitHub | | | | |
| Cloudflare | | | | |
| Figma | | | | |
| Domain registrar | | | | |
| Neudesk | | | | |

## Names
- Repository: `<owner>/<name>` (public or private)
- Production Worker: `<name>`; address before launch: `https://<name>.<subdomain>.workers.dev`
- Staging Worker (if any): `<name>-staging`
- Live domain:
- Figma file key:
- Figma MCP limits on this plan:
- Neudesk workspace:

## Secrets (names and stores only)
| Name | Store | What it's for | Made by, on |
|---|---|---|---|
| `CLOUDFLARE_API_TOKEN` | GitHub repository secret | Deploys the Workers | |

## Repository variables
| Name | Value |
|---|---|
| `CLOUDFLARE_ACCOUNT_ID` | |
| `LIVE_URL` | |
| `STAGING_URL` | (if staging) |
