// The workflows' own rules: a slow or failed extra never keeps a build from Neudesk, and only the site's own branch is
// ever deployed, also when a deploy is started by hand.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = f => readFileSync(new URL(`../.github/workflows/${f}`, import.meta.url), "utf8");
const jobsOf = text => text.slice(text.indexOf("\njobs:\n")).split(/^(?=  [\w-]+:\n)/m).slice(1);
const stepsOf = job => job.split(/^(?=      - )/m).slice(1);
const minutes = (text, indent) => Number(new RegExp(`^ {${indent}}timeout-minutes: (\\d+)`, "m").exec(text)?.[1] ?? NaN);

test("the review build: every extra has a limit, and all of them together leave time for the hand-over", () => {
  const [job] = jobsOf(read("neudesk-review.yml"));
  const extras = stepsOf(job).filter(s => /^ {8}continue-on-error: true/m.test(s));
  assert.ok(extras.length >= 5);
  for (const s of extras) assert.ok(minutes(s, 8) > 0, `no limit: ${s.split("\n")[0]}`);
  const all = extras.reduce((sum, s) => sum + minutes(s, 8), 0);
  assert.ok(minutes(job, 4) >= all + 15, `the job ends after ${minutes(job, 4)} minutes and its extras may take ${all}`);
  const last = stepsOf(job).at(-1);
  assert.match(last, /neudesk handover dist-review/);
  assert.doesNotMatch(last, /continue-on-error/);
});

test("CI: the scan has a limit that ends before its job does", () => {
  const job = jobsOf(read("ci.yml")).find(j => j.includes("run: npm run consent:scan"));
  const slow = stepsOf(job).filter(s => minutes(s, 8) > 0);
  assert.ok(slow.some(s => s.includes("run: npm run consent:scan")));
  assert.ok(minutes(job, 4) >= slow.reduce((sum, s) => sum + minutes(s, 8), 0) + 10);
});

for (const [file, branch] of [["deploy.yml", "main"], ["deploy-staging.yml", "neudesk/staging"]])
  test(`${file}: only ${branch} is deployed, whoever starts it`, () => {
    // A job that waits for the deploy is skipped with it.
    for (const job of jobsOf(read(file)).filter(j => !/^ {4}needs: deploy$/m.test(j)))
      assert.ok(/^ {4}if: (.*)$/m.exec(job)?.[1].endsWith(` && github.ref == 'refs/heads/${branch}'`), job.split("\n")[0]);
  });

for (const file of ["deploy.yml", "deploy-staging.yml"])
  test(`${file}: the first deploy is finished in one run`, () => {
    const steps = jobsOf(read(file)).flatMap(stepsOf);
    const at = s => steps.findIndex(t => t.includes(s));
    const [deploy, first, again] = [at("args=()"), at("        id: first\n"), at("if: steps.first.outputs[")];
    assert.ok(at("        id: access\n") < deploy && deploy < first && first + 1 === again);
    assert.match(steps[first], /if: steps\.access\.outputs\.team != '' && steps\.access\.outputs\[steps\.worker\.outputs\.aud\] == ''/);
    // The same Worker as before: the second deploy leaves out nothing the first one says.
    const said = s => [...s.matchAll(/--var "(\w+):/g)].map(m => m[1]);
    assert.deepEqual(said(steps[again]), said(steps[deploy]));
  });
