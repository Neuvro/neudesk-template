// A region's code (src/config/regions.json) is 2 to 8 letters, as Neudesk makes them, in the file and in its name's key.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { site } from "../src/lib/schema.ts";

const names = site.shape.region_names;
test("a region's name is kept under a code of 2 to 8 letters", () => {
  for (const code of ["uk", "usa", "emea", "benelux", "americas"]) assert.ok(names.safeParse({ [code]: "Sample region" }).success, code);
  for (const code of ["u", "scandinavia", "UK", "u-k", "u1", ""]) assert.ok(!names.safeParse({ [code]: "Sample region" }).success, code);
});
test("the regions' own check takes the same codes", () => {
  const source = readFileSync(new URL("../src/lib/regions.ts", import.meta.url), "utf8");
  const [code, prefix] = [...source.matchAll(/!\/(.+?)\/\.test\(r\.(?:code|prefix)\)/g)].map(m => new RegExp(m[1]));
  for (const c of ["uk", "emea", "americas"]) { assert.match(c, code); assert.match(`/${c}/`, prefix); }
  for (const c of ["u", "scandinavia", "UK"]) { assert.doesNotMatch(c, code); assert.doesNotMatch(`/${c}/`, prefix); }
  assert.match("/", prefix);
});
