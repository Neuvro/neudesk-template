# Progress
Last changed: Jan 2 2027

The template site: a website of sample content with every site feature Neudesk has. Owner: Novensum. No interview and no
Figma file: the kit's phases 0 to 3 are skipped (AGENTS.md), and the site is built with the kit's sample tokens and
motion as they are.

## Now
- Phase 4 (code) done. What changes in the contract and the packages reaches the template first: Neudesk's site guide,
  `changelog.md`, says what and when.

## Next, in order
1. Components still mark every value with `nd()`; the package keys values on its own, so most of those marks, and the
   keys the loaders hand to components, can go (lists, items, links' targets and dates keep theirs).

## Blocked
Nothing.

## Done
| Date | What | Pull request |
|---|---|---|
| Jan 2 2027 | Every build writes `/licenses.txt`, the licenses of the code and fonts the site sends to its visitors, and GSAP's own notice stays in the script (`site/integrations/licenses.mjs`) |  |
| Jan 1 2027 | A post always publishes whole: Neudesk asks for the title, address, type, date, summary and cover before one goes live (`fields` in `neudesk.json`), where the site's build used to refuse it afterwards. The title and description for search may be left empty: the post's own title and summary stand in. |  |
| Dec 31 2026 | The workflows, repaired: a slow check can't stop a build before it reaches Neudesk, a new site's first deploy attaches Access in the same run, and only `main` and `neudesk/staging` are deployed when a deploy is started by hand (`scripts/workflows.test.mjs`) |  |
| Dec 29 2026 | A line break typed in Neudesk is one on the page: every heading, paragraph, list entry, label, link and button draws the `\n` its content holds (`src/styles/global.css`). Every page of the build measures the same as before at 390 and 1440. |  |
| Dec 29 2026 | What an owner can change no longer breaks a page: a page whose hero is taken out keeps a main heading, a link can be an email, a phone number or a document, a page taken off the site leaves no link behind, and a region's code can be up to 8 letters. The last line of a page always comes in, a press on a button that is still rising counts, the wheel scrolls an open dialog and not the page behind, a video always has a button to play it, and pictures come at the size a screen needs. The launch is said in one file (`scripts/launched.json`). The checks catch more: words inside expressions, a picture or a font written into a page, a recording that couldn't be made. The button's ring and the row's pace are tokens. |  |
| Dec 28 2026 | A publish waits less: the browser the consent scan needs installs beside the checks before it, in CI and in the review build. Every check is still there, in the same order. |  |
| Dec 25 2026 | The menu's and the footer's lists and their links carry their keys in the review build, so a link can be moved, added and removed on the page. `check:pages` opens every page the build made, checks the banner of a site with nothing to ask (it never opens by itself) instead of stopping there, and always prints what the pages showed. Neudesk's newest packages (`astro` 0.7.0, `cli` 0.9.0, `redirects` 0.3.0 and the small steps of the rest). `neudesk doctor` still names `ui.new_tab`, a note only a screen reader speaks: cli 0.9.1 knows it | |
| Dec 24 2026 | Newer packages, together: Astro 7.5.2, Wrangler 4.175.0, `@neudesk-app/share-images` 0.6.0, `@neudesk-app/cli` 0.7.0 and the small steps of the rest, each out for a week or Neudesk's own. The two `overrides` that held the cli to the site's packages are gone. Every page of the live build is the same but for one script's file name. Not taken: Astro 7.5.3 (too new) and TypeScript 7 (a large step) | |
| Dec 24 2026 | The site says what it's made of (`components` in `neudesk.json`), and each component is marked in the review build. The questions are one shared list in `globals/questions.json`; a page may have its own title or its own list in `own.faq`, as the landing page does. The live build is the same file for file. The pre-check of `@neudesk-app/cli` 0.7 says it doesn't know `components` yet, which changes nothing | |
| Dec 24 2026 | Words published in Neudesk are never held back by a security notice about an old package: on Neudesk's publish branches the checks that aren't about the change only report (`scripts/what-changed.sh`, tested). A code change, and a package update of Neudesk's, still pass every check | #6 |
| Dec 23 2026 | A menu's links can be added, moved and removed in Neudesk (`lists` on the navigation and each of the footer's columns, 1 to 8), and every link people may change says whether it opens in a new tab (`newTab`, guide 3.12): the sample outside links do. The pre-check of `@neudesk-app/cli` 0.6.0 says `newTab` isn't a field it knows, as attention; the next cli knows it | #4 |
| Dec 23 2026 | The newest packages (`@neudesk-app/astro` 0.6.0, `consent` 0.3.2, `share-images` 0.5.1, `worker` 0.4.1), one copy of each: `overrides` in `site/package.json` holds `@neudesk-app/cli` 0.6.0 to the site's own, and goes once a newer cli names them. The workflow Neudesk's package updates use (`neudesk-update.yml`), and no package runs code as it installs (`site/.npmrc`) | #3 |
| Dec 23 2026 | With share images on, a page's card wins over a picture its content holds, unless the page keeps its own (`@neudesk-app/share-images` 0.5.0). Neudesk's site check runs in the review build on `main` (`@neudesk-app/cli` 0.6.0) | #1 |
| Dec 22 2026 | The template made public, as one commit | The first commit |
