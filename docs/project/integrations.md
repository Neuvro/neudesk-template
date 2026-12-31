# Integrations
Last changed: Dec 9 2026

| What | Choice | Owner's OK |
|---|---|---|
| Contact | A sample form on `/contact/` that posts nowhere and says so; a `mailto:` to `hello@example.com` | Novensum: no destination for a template |
| Analytics, marketing | None | Novensum |
| Cookie consent | The site's banner on Neudesk's consent runtime (`@neudesk-app/consent`, `@neudesk-app/astro`) reading the consent file in format 2 (`site/src/content/consent.json`, written by Neudesk's cookie manager); choices and the banner's daily counts logged by the site's own Worker in its own D1 (`@neudesk-app/worker`, composed in `site/worker/index.ts`); a visitor's deletion request by their consent ID: `npx --no-install neudesk consent-delete nd-template-consent <consent id>` from `site/` (`@neudesk-app/cli`; `--dry-run` counts first; `docs/kit/12-security-privacy.md` section 7) | Novensum |
| Fonts, embeds, other origins | None | Novensum |
