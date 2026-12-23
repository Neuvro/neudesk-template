// The site as files, whatever neudesk.json says is live (integrations/live.mjs): what the checks read, and what they
// compare with the review build, which is always files. The deploy runs `npm run build`. Works on every OS.
import { spawnSync } from "node:child_process";
const r = spawnSync("npx", ["astro", "build"], { stdio: "inherit", shell: process.platform === "win32", env: { ...process.env, SITE_LIVE: "" } });
process.exit(r.status ?? 1);
