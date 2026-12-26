import assert from "node:assert/strict";
import { test } from "node:test";
import { stepFrom } from "./weekly-packages.mjs";

const today = Date.parse("2026-12-26T00:00:00Z"), ago = days => new Date(today - days * 86_400_000).toISOString();
const doc = (versions, gone = []) => ({ versions: Object.fromEntries(Object.keys(versions).map(v => [v, gone.includes(v) ? { deprecated: "withdrawn" } : {}])), time: Object.fromEntries(Object.entries(versions).map(([v, days]) => [v, ago(days)])) });

test("the newest small step that has been out for a week", () => {
  assert.equal(stepFrom("4.3.5", doc({ "4.3.5": 90, "4.3.9": 20, "4.10.0": 8, "4.11.0": 6, "5.0.0": 30 }), today), "4.10.0");
});
test("under 1, the second number is a big step", () => {
  assert.equal(stepFrom("0.7.0", doc({ "0.7.0": 90, "0.7.2": 10, "0.8.0": 30 }), today), "0.7.2");
});
test("never a trial version, a withdrawn one, an older one or one with no date", () => {
  assert.equal(stepFrom("1.2.0", { ...doc({ "1.1.9": 9, "1.2.0": 90, "1.3.0-beta.1": 20, "1.3.0": 20 }, ["1.3.0"]) }, today), null);
  assert.equal(stepFrom("1.2.0", { versions: { "1.2.1": {} }, time: {} }, today), null);
  assert.equal(stepFrom("^1.2.0", doc({ "1.2.1": 20 }), today), null);
});
