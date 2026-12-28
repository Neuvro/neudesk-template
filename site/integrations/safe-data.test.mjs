// Words from content that go into a <script> of data (search engines' JSON-LD, the review build's page entry) go through
// ldText (@neudesk-app/astro/runtime): a title with </script> in it would otherwise close the block and become page.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";

const src = new URL("../src/", import.meta.url);
test("no component writes JSON into a page by itself", () => {
  for (const f of readdirSync(src, { recursive: true }).filter(f => f.endsWith(".astro")))
    assert.doesNotMatch(readFileSync(new URL(f.replaceAll("\\", "/"), src), "utf8"), /set:html=\{\s*JSON\.stringify/, f);
});
