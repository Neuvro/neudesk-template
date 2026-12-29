// Nothing on the site fades with GSAP's autoAlpha or animates `visibility` (docs/kit/07-motion.md section 4): the Tab key
// passes over what's hidden so, and it can't take the focus a part moves to it.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";

const src = new URL("../src/", import.meta.url);
test("scripts fade by opacity, never by visibility", () => {
  for (const f of readdirSync(src, { recursive: true }).map(f => f.replaceAll("\\", "/")).filter(f => /\.(ts|astro)$/.test(f))) {
    const code = readFileSync(new URL(f, src), "utf8").replace(/\/\/[^\n]*/g, "");
    assert.doesNotMatch(code, /autoAlpha|\bvisibility\s*:\s*["']/, f);
  }
});
