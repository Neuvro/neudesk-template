// Tests for the build's _headers as this site configures them (astro.config.mjs, @neudesk-app/headers): node --test integrations/
// The package's own tests cover the rest (framing only in the review build, unmarked inline scripts stopping the build,
// outside hosts): these hold the site's own part, its policy and its own rules after the package's.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import config from "../astro.config.mjs";

const OWN = readFileSync(new URL("../public/_headers", import.meta.url), "utf8");
const logger = { info() {} };
const integration = config.integrations.find(i => i.name === "@neudesk-app/headers");
const build = (own, html = "<script data-own>1</script>") => {
  const d = mkdtempSync(join(tmpdir(), "site-headers-"));
  writeFileSync(join(d, "index.html"), html);
  if (own !== null) writeFileSync(join(d, "_headers"), own);
  integration.hooks["astro:build:done"]({ dir: pathToFileURL(`${d}/`), logger });
  return readFileSync(join(d, "_headers"), "utf8");
};
// A rule's headers, as the asset server reads _headers: an address, then its indented headers.
const rule = (text, address) => text.split(/\n(?=\S)/).find(b => b.split("\n")[0] === address)?.split("\n").slice(1).map(l => l.trim()).filter(Boolean) ?? null;
const policy = text => Object.fromEntries(rule(text, "/*").find(h => h.startsWith("Content-Security-Policy: ")).slice(25).split("; ").map(d => [d.split(" ")[0], d]));

test("the site writes its headers with @neudesk-app/headers, after the redirects and before the downloads check", () => {
  assert.ok(integration, "astro.config.mjs has the package's integration");
  const names = config.integrations.map(i => i.name);
  assert.ok(names.indexOf("@neudesk-app/headers") > names.indexOf("@neudesk-app/redirects"));
  assert.equal(names.at(-1), "@neudesk-app/redirects/downloads");
});

test("the policy: styles from this origin plus 'unsafe-inline' only, no outside host anywhere", () => {
  const csp = policy(build(null));
  assert.equal(csp["style-src"], "style-src 'self' 'unsafe-inline'");
  assert.match(csp["script-src"], /^script-src 'self'( 'sha256-[A-Za-z0-9+/=]+')+$/);
  assert.equal(csp["default-src"], "default-src 'self'");
  assert.equal(csp["img-src"], "img-src 'self' data:");
  assert.equal(csp["connect-src"], "connect-src 'self'");
  assert.equal(csp["frame-src"], "frame-src 'none'");
  assert.equal(csp["frame-ancestors"], "frame-ancestors 'none'");
});

test("the security headers come first, for every address, then the site's own rules as written", () => {
  const text = build(OWN);
  assert.ok(text.startsWith("/*\n"));
  assert.ok(text.endsWith(`\n${OWN}`));
});

test("the downloads folder is served as downloads, never sniffed (Neudesk's site guide 11.12)", () => {
  assert.deepEqual(rule(build(OWN), "/files/*"), ["Content-Disposition: attachment", "X-Content-Type-Options: nosniff"]);
});
