# Progress
Last changed: Dec 24 2026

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

## Done
| Date | What | Pull request |
|---|---|---|
| Dec 24 2026 | What a first site with a live collection taught, in the live journal: an address without its closing slash leads to the page, a picture the build doesn't have is left out instead of taking the page down, a generated share image shows while the page still says what it was drawn from, and the posts' own files show until the first ones arrive from Neudesk. `check:live` tests each. `@neudesk-app/content` 0.3.0 and `media` 0.2.0, with its table for videos | #2 |
| Dec 24 2026 | The site says what it's made of (`components` in `neudesk.json`), and each component is marked in the review build. The questions are one shared list in `globals/questions.json`; a page may have its own title or its own list in `own.faq`, as the landing page does. The live build is the same file for file. The pre-check of `@neudesk-app/cli` 0.7 says it doesn't know `components` yet, which changes nothing | |
| Dec 24 2026 | Words published in Neudesk are never held back by a security notice about an old package: on Neudesk's publish branches the checks that aren't about the change only report (`scripts/what-changed.sh`, tested). A code change, and a package update of Neudesk's, still pass every check | #6 |
| Dec 23 2026 | A menu's links can be added, moved and removed in Neudesk (`lists` on the navigation and each of the footer's columns, 1 to 8), and every link people may change says whether it opens in a new tab (`newTab`, guide 3.12): the sample outside links do. The pre-check of `@neudesk-app/cli` 0.6.0 says `newTab` isn't a field it knows, as attention; the next cli knows it | #4 |
| Dec 23 2026 | The newest packages (`@neudesk-app/astro` 0.6.0, `consent` 0.3.2, `share-images` 0.5.1, `worker` 0.4.1), one copy of each: `overrides` in `site/package.json` holds `@neudesk-app/cli` 0.6.0 to the site's own, and goes once a newer cli names them. The workflow Neudesk's package updates use (`neudesk-update.yml`), and no package runs code as it installs (`site/.npmrc`) | #3 |
| Dec 23 2026 | With share images on, a page's card wins over a picture its content holds, unless the page keeps its own (`@neudesk-app/share-images` 0.5.0). Neudesk's site check runs in the review build on `main` (`@neudesk-app/cli` 0.6.0) | #1 |
| Dec 22 2026 | The template made public, as one commit | The first commit |
