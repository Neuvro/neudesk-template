// The site Worker: serves the static build from ASSETS, behind Cloudflare Access, composed from @neudesk-app/worker.
// Account-agnostic: everything account-specific comes from vars set at deploy time (.github/workflows/deploy.yml and
// deploy-staging.yml).
//
// - Access on every request unless ACCESS_REQUIRED is exactly "false". A missing or mistyped value keeps the gate on, and
//   a gate without a team domain or audience answers 403, so a config slip can only lock the site, never open it.
//   "false" is set only for local checks (wrangler dev --var ACCESS_REQUIRED:false); scripts/guard.mjs refuses a config
//   that sets it.
// - The staging Worker (STAGING_GATE "password") also asks for Neudesk's staging password after Access, with its rate
//   limit (GATE_LIMIT) and lockout store (GATE_DB, migrations-gate/).
// - `POST /api/consent` records a cookie decision in the D1 consent log (CONSENT_DB, migrations/), same origin only, a
//   fixed shape, no IP address, user agent or headers; CONSENT_RETENTION_DAYS prunes it daily (`scheduled`).
// - Every other path is served as built; the template has no routes of its own. A site adds its own /api/ routes (a
//   form's endpoint) with siteWorker({ routes }).
// - Logs: one line per request the Worker answers, with a request ID, the route, the result, the status and, on a
//   failure, the error class. Never the address, query, headers, cookies, country, IP address or anything a visitor sent.
//
// Pages and assets get their headers from the build's _headers (@neudesk-app/headers, astro.config.mjs); the Worker's
// own answers carry the same values from @neudesk-app/headers/policy.
import { site, type Env } from "./site.ts";

// No page is drawn here, so there is none to let go of.
export default site(async () => ({ success: true })) satisfies ExportedHandler<Env>;
