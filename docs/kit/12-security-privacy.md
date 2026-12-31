# 12. Security and privacy

A portfolio collects little, but it is still the owner's name on the address. The site's pages are static files. It sets strict headers, loads nothing from anyone else, stores nothing about a visitor but their cookie choice, and keeps every secret out of the code. Never loosen any of it to make something work: ask the owner.

## 1. Headers (written by `@neudesk-app/headers` after every build, set up in `astro.config.mjs`)
| Header | Value | Why |
|---|---|---|
| `Strict-Transport-Security` | `max-age=31536000; includeSubDomains` | HTTPS only, for a year |
| `Content-Security-Policy` | below | Only the site's own code and files run and load |
| `X-Content-Type-Options` | `nosniff` | Files are what they say they are |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | Other sites see the origin, never the path |
| `Permissions-Policy` | camera, microphone, geolocation, payment, USB, topics off | Features the site doesn't use stay off |
| `X-Robots-Tag` | `noindex, nofollow`, staging only (`NOINDEX=1`) | Staging is never indexed |

**The CSP:** `default-src 'self'`; `script-src 'self'` plus the SHA-256 of each inline script the site writes and marks `data-own` (any other inline script stops the build, so nothing that slips into content can run); `style-src 'self' 'unsafe-inline'` (style attributes carry layout and motion values); `img-src 'self' data:`; `font-src 'self'`; `connect-src 'self'`; `frame-src 'none'`; `object-src 'none'`; `base-uri 'self'`; `form-action 'self'`; `frame-ancestors 'none'` (the review build names Neudesk's app origin, nothing else).
- The package allows styles from the site's own origin only; the site adds `'unsafe-inline'` itself, in `astro.config.mjs` (`style: ["'unsafe-inline'"]`), with a comment saying why, and nothing else.
- An approved third party's origin goes in the integration's `hosts` (`script`, `connect`, `frame`, `img`) in `astro.config.mjs`, and nowhere else.
- A Worker's own answers carry the same values (`@neudesk-app/headers/policy`, through `@neudesk-app/worker`).
- Neudesk's review build works with this policy as it is (`03-neudesk.md` section 7.3).

## 2. Secrets
- **Only in their stores:** GitHub repository secrets (`CLOUDFLARE_API_TOKEN`), Cloudflare Worker secrets (if a route of the site's own needs one). Never in code, a Wrangler file, content, commits, logs, issues, pull requests or chat.
- **You never see a value.** You name the secret and the store; the owner puts it there in the web page. If a value is ever pasted into chat or a file, tell the owner to revoke it and make a new one.
- **Least privilege:** each token reaches only what it must (the deploy token: Workers, D1 and Access on one account). One token per purpose; named for its purpose.
- `.env` files are git-ignored; a public repository holds nothing that isn't public.
- Neudesk needs no secret at all (`03-neudesk.md` section 8).

## 3. Accounts
- Two-factor sign-in on GitHub, Cloudflare, Figma, the domain registrar and Neudesk. Passkeys where offered.
- The owner owns every account. Collaborators get the least access that works, removed when their work ends.
- `docs/project/accounts.md` lists every account and who has access, never a password.

## 4. GitHub Actions
- Actions pinned by commit SHA; Dependabot updates them.
- `permissions: contents: read` by default; `id-token: write` only on the Neudesk hand-over; `deployments: write` only where the deploy reports itself.
- `persist-credentials: false` on checkout.
- Never `pull_request_target`; never run a fork's code with secrets.
- The hand-over never on `pull_request`.

## 5. Dependencies
- Exact versions, the lockfile committed, `npm ci` in CI.
- Dependabot security updates on; a high or critical advisory fixed within 14 days (sooner if it's reachable from the built site).
- CI runs `npm audit` on every pull request. It stops a code change; on what people publish in Neudesk it only reports, so an old package never holds a word back (`scripts/what-changed.sh`).
- `npm audit` before adding anything; a new dependency has a reason in `decisions.md`.
- Nothing loaded from a CDN at runtime: every script, style and font is bundled or self-hosted.

## 6. Third parties
- **None without the owner's written OK,** recorded in `decisions.md`: no analytics, tag managers, chat widgets, embeds (video, maps, social posts), font services, form services or bot checks.
- When one is approved: its origin in the CSP lists (section 1); its consent category (section 7); every cookie or storage key it sets in the inventory; it never loads before consent if it isn't strictly necessary; it never loads in the review build if it tracks.
- Prefer what needs no third party: a video file served from the site, a static map picture linking to a map, a `mailto:` link.

## 7. Cookies, storage and consent
- **The starter stores one thing: the visitor's cookie choice,** in local storage, which the law needs it to keep. Add nothing unless a feature truly needs it.
- **Never a cookie named `__Host-nd_...` or `__Secure-nd_...`, and no service worker:** in Neudesk's preview those names are Neudesk's own sign-in, so Neudesk drops them from the site's answers, with `Service-Worker-Allowed` and `Clear-Site-Data`, and refuses a service worker's script (Neudesk's site guide, `developers.md` 15.9). The pages must work without a service worker.
- **The consent file** is `src/content/consent.json` (format 2, `"consent": 2` first), written by Neudesk's cookie manager: every service that stores or loads anything, with its cookies, purpose and category, the location rules and the banner's words. `CookieBanner.astro` draws whatever that file says, on Neudesk's runtime. There is no second list to keep: `npm run consent:scan` (`neudesk consent scan --run`) says what each page loads and stores that the file doesn't name.
- **Nothing that isn't strictly necessary before consent:** every script, frame and image that isn't Necessary stays held (`<script type="text/plain" data-nd-service="<service id>">`, `<iframe data-nd-service data-nd-src>`, `<img data-nd-service data-nd-src>`; inline ones also `data-own`) until the visitor's location rule and choice allow its category; Accept and Reject equally easy; Global Privacy Control honoured; a way to change the choice from every page (Neudesk's site guide, `consent.md` 16).
- Consent wording is the owner's (and their adviser's), never invented.
- **The consent log** is the site's own: each choice the banner makes is posted to the site's Worker (`@neudesk-app/worker`, `recordConsent` on `/api/consent`) and kept in the site's own D1 in the EU, one row a decision: a random consent ID made in the browser, the time, the banner's version, the country (two letters), the rule set, the choices, how they were made (Accept, Reject, Choose, Global Privacy Control) and the decision it replaced; no name, email, IP address or user agent. **A visitor who asks for their record to be deleted** gives the consent ID their browser holds (the banner's record in local storage); from `site/`, `npx --no-install neudesk consent-delete <consent database> <consent id>` (`@neudesk-app/cli` 0.1.1 or later) deletes that decision and its whole chain (the ones it replaced and the ones that replaced it) and prints only counts. Run it with `--dry-run` first to count what it would delete. It reads `CLOUDFLARE_API_TOKEN` (Account, D1, Edit) and `CLOUDFLARE_ACCOUNT_ID` from the environment, never from a file. Write the request and the count in the owner's own records, not the ID.

## 8. Forms
- **Submissions go to the owner's own systems** (their email service or CRM), never to Neudesk and never stored by the site.
- The simplest contact is a `mailto:` link: no form, no data, no third party.
- A real form needs a destination the owner chooses, its keys as Worker secrets, spam protection (a bot check is a third party: written OK), only the fields needed, a clear failure state, no personal data in logs. Staging sends to a test destination.
- A form's words are content (`03-neudesk.md` section 5).

## 9. Access before launch, and staging
- Until launch, Cloudflare Access in front of the `workers.dev` address (`00-setup.md` step 5.8: the deploys turn it on).
- Staging always behind Access, never indexed (`03-neudesk.md` section 9.3).

## 10. Claims and legal pages
- No security, privacy, compliance or certification claim in the copy that the owner can't prove.
- A privacy notice is needed once the site collects anything (a form, analytics). Its text comes from the owner (and their adviser), never invented; lock it in `neudesk.json` if it changes only through them.

## 11. If something goes wrong
- A secret exposed: the owner revokes it at once and makes a new one; check the deploy and the account's audit log; write what happened in `progress.md`.
- A bad deploy: revert the merge with a pull request (or, once connected, Put back in Neudesk); Cloudflare also keeps earlier Worker versions to roll back to (Workers, the Worker, Deployments).
