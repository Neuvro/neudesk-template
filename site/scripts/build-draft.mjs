// The review Worker's build (worker/review.ts), written to dist-draft/ while a collection is live (integrations/live.mjs);
// nothing when none is. Its style and script files then join the review build, where Neudesk's editor asks for them. This
// folder is never handed to Neudesk, and never deployed as the site. Works on every OS. Run: npm run build:draft
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, rmSync } from "node:fs";
import { liveNow } from "../integrations/live.mjs";

rmSync("dist-draft", { recursive: true, force: true });
const names = liveNow();
if (!names.length) { console.log("draft: no collection is live, so there is no review Worker to build"); process.exit(0); }
const r = spawnSync("npx", ["astro", "build", "--outDir", "dist-draft"], {
  stdio: "inherit",
  shell: process.platform === "win32",
  env: { ...process.env, NEUDESK_REVIEW: "1", SITE_LIVE: names.join(","), FRAME_ANCESTORS: process.env.NEUDESK_ORIGIN || "https://next.neudesk.app" },
});
if (r.status === 0 && existsSync("dist-review")) cpSync("dist-draft/client/_astro", "dist-review/_astro", { recursive: true });
process.exit(r.status ?? 1);
