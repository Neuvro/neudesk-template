// The review build (docs/kit/03-neudesk.md section 7): the production build with Neudesk's keys and manifest, framed
// only by Neudesk's app origin, written to dist-review/. Works on every OS. Run: npm run build:review
import { spawnSync } from "node:child_process";
const origin = process.env.NEUDESK_ORIGIN || "https://next.neudesk.app";
const r = spawnSync("npx", ["astro", "build", "--outDir", "dist-review"], {
  stdio: "inherit",
  shell: process.platform === "win32",
  env: { ...process.env, NEUDESK_REVIEW: "1", FRAME_ANCESTORS: origin },
});
process.exit(r.status ?? 1);
