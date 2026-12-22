# Prompt 4: the style guide in Figma

After every page is approved. Paste everything between the lines.

---

Read `AGENTS.md` and follow it, then `docs/project/progress.md`, `docs/kit/10-figma.md` section 5, `docs/kit/04-foundations.md` and `docs/kit/05-components.md`. We are in phase 3: pulling the style guide out of the approved pages.

1. List every colour, text style, spacing value, radius and effect the approved frames use (a read-only script), and show me the list.
2. Propose the system: merged near-duplicates, one spacing scale, a short list of text styles, the colour roles with their contrast ratios. Ask me to approve anything that changes what a page looks like.
3. Make the variable collections, text styles, effect styles and components as section 5 says, with web code syntax on every variable.
4. Rebind every page frame to them; run the unbound-values check until it lists nothing.
5. Export `design/tokens.json` (`04-foundations.md` section 9), run `npm run tokens` and `npm run verify`, and record the component list in `docs/project/figma.md`.
6. Show me the style guide page and ask me to approve it. Record it in `decisions.md`, update `progress.md`, commit on a branch, pull request, merge on green CI.

Stop there. Phase 4 (the build) comes next.

---
