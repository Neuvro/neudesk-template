// The addresses a link may hold (src/lib/schema.ts): everything Neudesk's link editor writes, so a link somebody chose
// there never stops a publish, and nothing else.
import { test } from "node:test";
import assert from "node:assert/strict";
import { footerLink, href, link } from "../src/lib/schema.ts";

const outside = ["https://www.example.com", "https://www.example.com/a/b?c=d#e", "mailto:name@example.com", "mailto:o'name+tag@mail.example.com", "mailto:name@example.com?subject=Hello%20there", "tel:+44 20 7946 0000", "tel:555-0100"];
const inside = ["/", "/work/", "/work/#questions", "/files/report.pdf", "/files/Report_2026.final.docx", "/llms.txt"];
const never = ["", "work", "http://www.example.com", "javascript:alert(1)", "data:text/html,x", "//www.example.com", "/../secret.pdf", "/files/run.exe", "mailto:", "tel:", "tel:call me", "/work/?a=b"];
const takes = (schema, v) => schema.safeParse(v).success;

test("a link kept as a string: a page, a document, a web address, an email or a phone", () => {
  for (const v of [...inside, ...outside]) assert.ok(takes(href, v), v);
  for (const v of never) assert.ok(!takes(href, v), v);
});
test("a link kept as a kind: outside is a web address, an email or a phone, never a path", () => {
  for (const v of outside) {
    assert.ok(takes(link, { type: "external", to: v }), v);
    assert.ok(takes(footerLink, { type: "external", url: v }), v);
  }
  for (const v of [...inside, ...never]) assert.ok(!takes(link, { type: "external", to: v }) && !takes(footerLink, { type: "external", url: v }), v);
});
