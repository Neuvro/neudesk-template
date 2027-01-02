// @ts-check
import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import neudesk from "@neudesk-app/astro";
import securityHeaders from "@neudesk-app/headers/astro";
import redirects, { downloads } from "@neudesk-app/redirects/astro";
import shareImages from "@neudesk-app/share-images/astro";
import licenses from "./integrations/licenses.mjs";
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

export default defineConfig({
  site: "https://www.example.com", // the live address: set in docs/kit/00-setup.md step 4
  output: "static",
  trailingSlash: "always",
  build: { format: "directory", inlineStylesheets: "never" },
  // On (Astro's default, said here so it stays on): in `astro dev` every element then carries data-astro-source-file
  // and data-astro-source-loc, which Neudesk's live preview points with. Never in a build.
  devToolbar: { enabled: true },
  // No script goes into a page: Astro would write a small one there, and the security headers refuse it.
  vite: { plugins: [tailwindcss()], build: { assetsInlineLimit: 0 } },
  // In this order: the styles are made from design/tokens.json before anything reads them, the manifest takes its blocks out of the pages, then the redirects and the headers are written, then
  // the downloads are checked against the headers. licenses() writes /licenses.txt: whose code and fonts the site sends.
  integrations: [tokens(), licenses(), review, shareImages(), redirects(), headers, downloads()],
});
