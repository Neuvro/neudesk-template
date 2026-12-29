// The addresses a link may hold (src/lib/schema.ts): everything Neudesk's link editor writes, so a link somebody chose
// there never stops a publish, and nothing else.
import { test } from "node:test";
import assert from "node:assert/strict";
import { footerLink, href, link, pageMeta } from "../src/lib/schema.ts";

const outside = [
  "https://www.example.com", "https://www.example.com/a/b?c=d#e", "HTTPS://www.example.com/", "https://www.example.com/a'b\"c", "https://www.example.com:443/",
  "mailto:name@example.com", "mailto:o'name+tag@mail.example.com", "mailto:name%40example.com", "MAILTO:name@example.com",
  "mailto:name@example.com?subject=Hello%20there", "mailto:name@example.com?subject=Hello there", 'mailto:name@example.com?subject=The "sample" & more', "mailto:name@example.com?Subject=",
  "tel:+44 20 7946 0000", "tel:555-0100", "tel:112",
];
const inside = [
  "/", "/work/", "/work", "/work/#questions", "/work/#Part_2", "/Work_and_play/", "/about.html", "/about.html#team", "/a/B_c/d-e.html", "/caf%C3%A9/", "/café/",
  "/files/report.pdf", "/files/Report_2026.final.docx", "/files/o'neill.pdf", "/files/a&b(1),c.pdf", "/llms.txt",
];
const never = [
  "", " ", "work", "#questions", "http://www.example.com", "javascript:alert(1)", "data:text/html,x", "vbscript:x", "file:///x", "ftp://example.com",
  "//www.example.com", "//evil/", "///evil/", "//2130706433/", "/\\evil/", "\\\\evil\\", "/../secret.pdf", "/work/?a=b", "/work/#a b", "/a b/", "/work\n/",
  "https:\\\\evil.com", "https:/\\evil.com", "https://user:pw@example.com", "https://user@example.com", "https://2130706433/", "https://127.0.0.1/", "https://[::1]/", "https://localhost/", "https://", "https://www.example.com/a b",
  "mailto:", "mailto:name", "mailto:?subject=x", "mailto:a@example.com,b@example.com", "mailto:%zz@example.com", "tel:", "tel:12", "tel:call me",
];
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
test("a page's own canonical address: a page of the site or an https address", () => {
  const { seo_canonical } = pageMeta.shape;
  for (const v of ["", "/work/", "https://www.example.com/work/"]) assert.ok(takes(seo_canonical, v), v);
  for (const v of ["//evil/", "https:\\\\evil.com", "https://user:pw@example.com/", "mailto:name@example.com"]) assert.ok(!takes(seo_canonical, v), v);
});
test("spaces around an address are dropped, and https: always gets its slashes", () => {
  assert.equal(href.parse(" /work/ "), "/work/");
  assert.equal(link.parse({ type: "external", to: " https:www.example.com/a " }).to, "https://www.example.com/a");
  assert.equal(href.parse("https://www.example.com//a"), "https://www.example.com//a");
});
