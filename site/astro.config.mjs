// @ts-check
import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import neudesk from "@neudesk-app/astro";
import securityHeaders from "@neudesk-app/headers/astro";
import redirects, { downloads } from "@neudesk-app/redirects/astro";
import shareImages from "@neudesk-app/share-images/astro";
import { live } from "./integrations/live.mjs";
import tokens from "./integrations/tokens.mjs";

// Neudesk's review build (NEUDESK_REVIEW=1 only; nothing in any other build): keys, the manifest (with the consent
// file's format and version), and the consent runtime's forced place (`?nd-consent-place`), which `neudesk consent scan`
// uses. Item pages take their address from their item's slug.
const review = neudesk({ slugged: ["projects", "posts", "legal-documents"] });

// The security headers (@neudesk-app/headers): after every build, every page's headers in _headers, then
// public/_headers as written. Scripts only from this origin and the hashes of the site's own inline scripts (marked
// data-own); frame-ancestors 'none' except in the review build. The package allows styles from this origin only; the
// site adds 'unsafe-inline' and nothing else, because its markup carries style attributes for layout and motion (the
// design system page's token samples and motion rows). Approved third parties go in `hosts` (there are none).
// integrations/headers.test.mjs holds this config to exactly that.
const headers = securityHeaders({ style: ["'unsafe-inline'"] });

// The pages of a live collection (neudesk.json `live`), drawn when somebody visits. With none live it adds nothing.
const lively = live();

export default defineConfig({
  ...lively.config,
  site: "https://www.example.com", // the live address: set in docs/kit/00-setup.md step 4
  output: "static",
  trailingSlash: "always",
  build: { format: "directory", inlineStylesheets: "never" },
  // On (Astro's default, said here so it stays on): in `astro dev` every element then carries data-astro-source-file
  // and data-astro-source-loc, which Neudesk's live preview points with. Never in a build.
  devToolbar: { enabled: true },
  vite: { plugins: [tailwindcss()] },
  // In this order: the styles are made from design/tokens.json before anything reads them, the manifest takes its blocks out of the pages, then the redirects and the headers are written, then
  // the downloads are checked against the headers.
  integrations: [tokens(), ...lively.integrations, review, shareImages(), redirects(), headers, downloads()],
});
