// The tokens check (check-tokens.mjs) on small files: a class or a variable no token has makes no CSS and no error, so
// the check is the only thing that says so.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const site = fileURLToPath(new URL("..", import.meta.url));
/** What the check says of a component with this markup: null when it passes. */
function said(markup) {
  const root = mkdtempSync(join(tmpdir(), "tokens-"));
  try {
    for (const d of ["src/styles", "src/lib", "design", "scripts"]) mkdirSync(join(root, d), { recursive: true });
    // The sample's tokens, not the site's: people change those in Neudesk.
    cpSync(join(site, "scripts/sample-site/design/tokens.json"), join(root, "design/tokens.json"));
    for (const f of ["scripts/tokens.mjs", "scripts/check-tokens.mjs"]) cpSync(join(site, f), join(root, f));
    writeFileSync(join(root, "src/One.astro"), markup);
    const r = spawnSync(process.execPath, ["scripts/check-tokens.mjs"], { cwd: root, encoding: "utf8" });
    return r.status === 0 ? null : r.stderr;
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

test("a class of a token the design has passes, one it hasn't fails", () => {
  assert.equal(said('<a class="text-fg shadow-ring hover:bg-fg rounded-pill ease-out p-24">x</a>'), null);
  for (const name of ["shadow-nothing", "bg-nothing", "text-nothing", "rounded-nothing", "ease-nothing", "hover:bg-nothing", "p-25"]) assert.match(said(`<a class="flex ${name}">x</a>`) ?? "passed", new RegExp(name.replace("hover:", "")), name);
});
test("a literal value, and a variable nothing sets, fail", () => {
  assert.match(said("<style>a { color: #123456; }</style>"), /a literal color|a literal colour/);
  assert.match(said("<style>a { padding: 13px; }</style>"), /a number with a unit/);
  assert.match(said("<style>a { color: var(--color-nothing); }</style>"), /a variable nothing sets/);
});
