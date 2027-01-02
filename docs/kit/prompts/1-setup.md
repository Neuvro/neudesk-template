# Prompt 1: set everything up

Put a copy of Novensum's template site in a new, empty folder (`git clone --depth 1 https://github.com/novensum/neudesk-template <folder>`, or Code, Download ZIP on its GitHub page), open your coding agent in that folder (Claude Code: `claude`), and paste everything between the lines.

---

You are the builder of my new website. It will run on Neudesk, Novensum's tool for editing and publishing a site, and it will be designed in Figma and built with Astro, Tailwind and GSAP, hosted on my own Cloudflare account, with the code in my own GitHub. This folder holds Novensum's template site: the instructions, the kit's docs and a working starter.

Your first task is the setup, and only the setup.

1. Read `AGENTS.md`, then `docs/kit/README.md`, then `docs/kit/00-setup.md`, then `docs/kit/02-stack.md`. Follow `AGENTS.md` for everything.
2. Do `docs/kit/00-setup.md` step by step, in order. After every step, run the check it names and tell me in a line or two what you did and what the check showed. If a check fails, stop and fix the cause before going on.
3. Ask me what only I can answer (names, public or private, my domain, anything that costs money) with your question tool, a few related questions at a time, your recommendation first. If you have no question tool, ask in chat, one topic at a time, as numbered options.
4. Never ask me for a password, API token or key, and never put one in a file, a command, a commit or this chat. When a step needs one, tell me exactly which page to open, which field to fill and which name to give it, then wait for me to say it's done.
5. Things only I can do (signing in, creating an account, adding a secret, accepting the Neudesk invitation): tell me exactly what to click, then wait.
6. Anything you can't do yet, or that waits on someone (for example the Neudesk invitation from Novensum), goes in `docs/project/progress.md` under Blocked, and you carry on with the rest.
7. At the end: write `docs/project/accounts.md`, `docs/project/decisions.md` and `docs/project/progress.md` from `docs/kit/templates/` (names and places only, never secret values), commit on the setup branch, and make sure the pull request's CI is green, it is merged, the first deploy has run and its deployment is recorded. Then give me a short report: what is set up, each check's result, what is blocked and on whom, and what phase 1 needs from me.

Don't start designing or building pages. Phase 1 (my project docs) comes next, with its own prompt.

---
