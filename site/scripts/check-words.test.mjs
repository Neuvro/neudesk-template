// The words check, on a small folder of its own: words in markup are found wherever the markup is written, and code
// isn't taken for words. Run: npm test
import test from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";

function check(body, name = "Sample.astro") {
  const root = mkdtempSync(join(tmpdir(), "words-"));
  mkdirSync(join(root, "src/components"), { recursive: true });
  writeFileSync(join(root, "src/components", name), body);
  const run = spawnSync(process.execPath, [join(import.meta.dirname, "check-words.mjs"), root], { encoding: "utf8" });
  rmSync(root, { recursive: true });
  return { failed: run.status === 1, said: run.stderr };
}

for (const [what, body] of Object.entries({
  "between tags": `<p>Sample words</p>`,
  "in a map": `<ul>{items.map(item => <li class="px-4">{item.title}<span>Sample words</span></li>)}</ul>`,
  "in a map with a body": `<ul>{items.map(item => { const a = 1 < 2; return <li>Sample words</li>; })}</ul>`,
  "under a condition": `{open && (<div><p>Sample words</p></div>)}`,
  "in the other half of a condition": `{open ? <Media src={item.src} /> : <p>Sample words</p>}`,
  "in a fragment": `{open && <>Sample words <b>{name}</b></>}`,
  "two expressions deep": `{a.map(x => <ul>{x.map(y => <li>{y > 2 && <b>Sample words</b>}</li>)}</ul>)}`,
  "after a pattern with quotes": `{a.replace(/["']/g, "") && <p>Sample words</p>}`,
  "as a string": `<p>{"Sample words"}</p>`,
  "as either string": `<p>{open ? "Sample words" : close}</p>`,
  "as a string to fall back on": `<p>{(name || "Sample words")}</p>`,
  "in a template": "<p>{`Sample words ${count}`}</p>",
  "in a label": `<button aria-label="Sample words"></button>`,
  "in a label inside a map": `{items.map(i => <button aria-label="Sample words">{i.name}</button>)}`,
  "in a label's expression": `<button aria-label={open ? "Sample words" : label}></button>`,
}))
  test(`words ${what} are found`, () => {
    const { failed, said } = check(`---\nconst title = "Not read";\n---\n<div>\n${body}\n</div>\n`);
    assert.ok(failed, body);
    assert.match(said, /Sample\.astro:5: .*Sample words/);
  });

test("code isn't taken for words", () => {
  const { failed, said } = check(`---
const kind = "sample";
---
<!-- A note -->
<section class="px-4" data-kind="sample" data-title="sample">
  {/* A note with <b>words</b> */}
  {items.map(item => <li class:list={["a", item.on && "b"]} style={\`--n:\${item.n}\`}>{item.title}</li>)}
  {kind === "sample" && <Card heading="h2" words={item} />}
  {a.length > 1 && b < c && <p>{format(date, "long", { month: "short" })}</p>}
  <Button href={open ? "/work/" : "/contact/"} variant={open ? "first" : "second"}>{label}</Button>
  <img alt={item.alt} src="/images/sample.png" /><br>
  <p>{item.title}</p>
</section>
<script>const word = "sample"; if (a < b) go("there");</script>
`);
  assert.equal(failed, false, said);
});

test("a script that sets words is found", () => {
  assert.ok(check(`el.textContent = "Sample words";`, "sample.ts").failed);
  assert.ok(check(`el.setAttribute("aria-label", "Sample words");`, "sample.ts").failed);
  assert.equal(check(`el.textContent = el.dataset.words;`, "sample.ts").failed, false);
});
