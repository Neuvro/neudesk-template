# 09. Copywriting

Every word on the site is the owner's. Your job is to put their words in the right place, in the right shape, and to help them write when they ask. Their voice lives in `docs/project/voice.md`; this file is the craft and the house defaults.

## 1. Rules that never bend
- **Never invent:** no clients, collaborators, numbers, results, awards, press, quotes, testimonials, dates or claims. Not in the copy, the designs, the alt text, the structured data or the sample content.
- **Testimonials and quotes** only as the person gave them, with their name and role as they approved, and the owner's confirmation they may be published.
- **Client names and their work** only with the owner's confirmation that the client allows it (many contracts don't).
- **Results** only as the owner states and can stand behind ("Launched in March 2026", "Shortlisted for ..." with the real award). Never "increased conversions by 40%" without the owner's source.
- **No compliance, certification or legal claims** the owner can't prove.
- **A placeholder says what is needed and who supplies it,** in this exact form, so it is easy to find and can't ship: `<what>, supplied by the owner.` (`Project summary, supplied by the owner.`). Every placeholder is listed in `docs/project/content-inventory.md`, Gaps. Launch checks that none are left (`08-seo.md` section 11).
- **Drafting:** only when the owner asks. A draft is marked as a draft in the pull request and in `content-inventory.md`, and the owner approves it word for word before it counts as content.

## 2. House defaults (the voice doc can override any of these)
- Plain, specific, active. Short sentences. One idea each.
- Real nouns over adjectives: the project, the medium, the tool, the outcome.
- **No hype words:** seamless, robust, cutting-edge, world-class, best-in-class, innovative, passionate, revolutionary, synergy, leverage, unlock, elevate, game-changer.
- No exclamation marks. No em dashes (a full stop, a comma or a colon instead).
- Sentence case for headings and buttons.
- Numbers as digits (`3 projects`), dates written the region's way.
- One spelling region throughout (US or UK), set in `voice.md`.
- Show, then say: put the claim next to the work that proves it.

## 3. Patterns
**Headlines:** a statement, and, where the design has a second line, its turn. Short enough to read at a glance; the page's subject in it.
- Hero: who the owner is and what they do, in one line. Not a slogan.
- Section titles: what the section shows ("Selected work", "How I work", "Get in touch").

**Leads:** one or two sentences saying what this is, for whom, and why it matters.

**Buttons:** a verb first, saying what happens: "See the work", "Email me", "Download the CV". Never "Submit", "Click here" or "Learn more" alone.

**Links:** say where they go; external links say they leave the site where it matters.

**Project write-ups** (the owner's facts, this order unless the voice doc says otherwise):
1. One line: what it is and for whom.
2. The brief or problem.
3. The owner's role (and the team, credited by name only with their OK).
4. The approach: the key decisions and why.
5. The outcome: what shipped, and results the owner can stand behind.
6. Credits.

**About:** who they are, what they do, how they work, who they've worked with (with permission), how to reach them. First person or third, as `voice.md` says, consistently.

## 4. Microcopy
- **Form labels** say what to enter; **hints** say the format before the person gets it wrong; **errors** say what's wrong and how to fix it ("Enter an email address like name@example.com"), next to the field, and in a summary at the top on send.
- **Success:** says what happens next ("Thanks. I reply within two working days." only if the owner commits to it).
- **Empty states** say why it's empty and what to do.
- **404:** says the page isn't here and offers the way back (home, the work).
- **Accessible names** contain the visible words; an icon-only button has a name that says what it does ("Open menu").
- Screen-reader-only text is content too (the skip link, "opens in a new tab").

## 5. Alt text
- Says what the picture shows that matters here, in about one sentence (under 125 characters as a guide). Not "image of" or "picture of".
- A picture of text: the text.
- A project shot: what the viewer should notice ("The Harbour poster series on a gallery wall, three colourways side by side").
- Decorative pictures (textures, flourishes): empty alt (`""`), no field.
- The owner approves alt text like any copy; Neudesk lets them change it later beside each picture.

## 6. Writing for search and assistants
- Use the words people search for, naturally: the owner's discipline, their tools, their place ("brand designer in Leeds") where true.
- One clear topic per page; the title, the `h1` and the first paragraph agree.
- Specific beats general: "Identity and packaging for a craft brewery" beats "branding work".

## 7. Where the words go
- Every word in a JSON content file (`03-neudesk.md` section 3), in the field the loader reads, with its line breaks as `\n` and its placeholders in braces (`{count}`).
- Rich text only with the tags the site allows; no inline styles.
- One value per field: never build a sentence from fragments in code (it can't be edited or translated).

## 8. Before content is done
- Spelling and grammar checked, in the voice's region.
- Read aloud: it sounds like the owner.
- Every claim traced to the owner.
- No placeholder left on the page being signed off.
- The owner's approval recorded in `docs/project/content-inventory.md`.
