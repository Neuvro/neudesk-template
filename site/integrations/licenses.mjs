// The licenses of what other people made and this site sends to its visitors. An open source license asks that its text goes
// with every copy, so each build writes /licenses.txt: the packages in the site's scripts, read by Vite from what's installed,
// and the fonts, from the license kept beside them in src/assets/fonts. A license comment in a script stays in it.
import { appendFileSync, existsSync, readdirSync, readFileSync } from "node:fs";

const FONTS = new URL("../src/assets/fonts/", import.meta.url);

/** @returns {import("astro").AstroIntegration} */
export default function licenses() {
  return {
    name: "licenses",
    hooks: {
      "astro:config:setup": ({ updateConfig }) => {
        updateConfig({ vite: { build: { license: { fileName: "licenses.txt" }, rolldownOptions: { output: { comments: { legal: true } } } } } });
      },
      "astro:build:done": ({ dir }) => {
        const fonts = existsSync(FONTS) ? readdirSync(FONTS).filter(f => /licen[cs]e|ofl/i.test(f)).sort() : [];
        for (const f of fonts) appendFileSync(new URL("licenses.txt", dir), `\n## The font ${f.replace(/[-_.]?(?:licen[cs]e|ofl).*$/i, "")}\n\n${readFileSync(new URL(f, FONTS), "utf8").trim()}\n`);
      },
    },
  };
}
