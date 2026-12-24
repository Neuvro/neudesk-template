// The site's look comes from design/tokens.json (docs/kit/04-foundations.md): this makes src/styles/tokens.css and
// src/lib/tokens.ts from it before anything reads them, in every build, `astro dev` and `astro check`. So a change to that
// one file, by hand or published from Neudesk's Design system tab, is all a change of look takes; neither output is in git.
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

/** @returns {import("astro").AstroIntegration} */
export default function tokens() {
  return {
    name: "tokens",
    hooks: {
      "astro:config:setup": ({ addWatchFile }) => {
        addWatchFile(new URL("../design/tokens.json", import.meta.url)); // `astro dev` starts again when it changes
        execFileSync(process.execPath, [fileURLToPath(new URL("../scripts/tokens.mjs", import.meta.url))], { stdio: "inherit" });
      },
    },
  };
}
