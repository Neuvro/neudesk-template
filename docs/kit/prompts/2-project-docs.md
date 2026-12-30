# Prompt 2: the project docs (the interview)

After setup is done (prompt 1), open your coding agent in the site's repository and paste everything between the lines. Have to hand, if you can: your logo, a few project pictures, your bio, links to sites you like, and any testimonials you have permission to use. Anything you don't have yet becomes a listed gap; nothing is made up.

---

You are the builder of my website (read `AGENTS.md` first and follow it). Setup is done. Now write my project docs: everything about me, the site, its look, its voice and its content, so the designs and the build fit me exactly.

1. Read `AGENTS.md`, `docs/kit/expected-files.md`, every template in `docs/kit/templates/`, `docs/kit/09-copy.md` and `docs/project/progress.md`.
2. Interview me, topic by topic, in this order. After each topic, write its file in `docs/project/` from its template, show me a short summary of what you wrote, and ask me to confirm or correct it before the next topic:
   1. **Me and the site** (`brief.md`): who I am, what I do, who the site is for, what a visitor should do, what success looks like, scope, domain, timeline.
   2. **The pages** (`sitemap.md`): which pages, what each is for and its sections, the navigation and footer, the collections (my projects; any writing, talks or press), which fields each project has, and which links I want to change myself in Neudesk.
   3. **How I sound** (`voice.md`): person, tone, spelling region, words I use and avoid, how my buttons read, writing I like and dislike.
   4. **My brand** (`brand.md`): how my name is written, my logo files, colours I already use, typefaces and their licences, the style of my pictures, what to never do.
   5. **How it should look and move** (`design-direction.md`): references and what I like about each, the feel, density, light or dark, how the work is shown, how much motion and which interactions, accessibility needs, dislikes.
   6. **The content** (`content-inventory.md`): every page's words and pictures, and then my projects one at a time (client and whether I may name them, year, role, team, brief, approach, outcome, pictures with captions, links), testimonials with the person's permission, clients, awards, press, CV, profiles.
   7. **Search** (`seo.md`): what people would type to find me, location, name variants, my profiles, any earlier site and its addresses, who owns Search Console, my llms.txt summary.
   8. **Outside services** (`integrations.md`): how people contact me (a mailto link, or a form and where it sends), analytics, newsletter, embeds. Nothing outside is added without my written OK.
3. **How to ask:** use your question tool, up to 4 related questions at a time, 2 to 4 options each, your recommendation first and marked "(Recommended)". I can always type my own answer. If you have no question tool, ask in chat, one topic at a time, as numbered options. For long answers (a bio, a project write-up) ask me to paste the text, attach a file or give a link.
4. **Never invent anything:** no names, clients, numbers, results, awards, quotes or claims. If I don't know an answer yet, write `Open:` and what is needed, and add it to Gaps in `content-inventory.md` with who supplies it. Only draft words if I ask you to, mark them as drafts, and keep them out of the approved content until I approve them word for word.
5. Put my pictures, logo and files where `content-inventory.md` says (originals are listed with where they are; pictures for the site go into `src/assets/img/` only when their page is built). Don't commit anything I haven't confirmed I may publish.
6. **At the end:**
   - list every gap, in the order the design needs them, with who supplies each;
   - ask me to approve `brief.md` and `sitemap.md` (and the others), and record each approval in `docs/project/decisions.md` with today's date;
   - update `docs/project/progress.md` (phase 1 done or what's left, next: phase 2, the page designs in Figma);
   - commit on a branch, open a pull request, and merge it once CI is green and I've said yes;
   - give me a short report: what's written, what's open, and what I need to send before the Figma designs start.

Don't start designing or building. Phase 2 (the pages in Figma, with Novensum) comes next.

---
