# Progress
Last changed: Dec 23 2026

The template site: a website of sample content with every site feature Neudesk has. Owner: Neuvro. No interview and no
Figma file: the kit's phases 0 to 3 are skipped (AGENTS.md), and the site is built with the kit's sample tokens and
motion as they are.

## Now
- Phase 4 (code) done. What changes in the contract and the packages reaches the template first: Neudesk's site guide,
  `changelog.md`, says what and when.

## Next, in order
1. The projects live too: the menu's typed links name a project, so every page would show one.
2. Components still mark every value with `nd()`; the package keys values on its own, so most of those marks, and the
   keys the loaders hand to components, can go (lists, items, links' targets and dates keep theirs).

## Blocked
- The live journal's pull request waits for Neudesk to take new items in a folder, and live collections, on production:
  a site copied from here before then couldn't add a post.
- The review Worker (`site/worker/review.ts`, drafts on live pages) needs `@neudesk-app/content` 0.2.0 and
  `@neudesk-app/astro` 0.6.0, which aren't on npm yet: until they're installed here, the type check and `check:draft` fail.

## Done
| Date | What | Pull request |
|---|---|---|
| Dec 22 2026 | The template made public, as one commit | The first commit |
