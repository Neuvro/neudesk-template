// The review Worker, `<the site's Worker>-review` (Neudesk's site guide 3.6, drafts on live pages): draws a page that shows
// a live item with what isn't published yet in it, for Neudesk's editor. It answers Neudesk's signed requests and nobody
// else, and can only read the items. The site itself has nothing of it. Built by scripts/build-draft.mjs.
import { withEnv } from "cloudflare:workers";
import { handle } from "@astrojs/cloudflare/handler";
import { keysOf } from "@neudesk-app/astro/live";
import { reviewWorker } from "@neudesk-app/content/review";
import { paths } from "./pages.ts";
import type { Env } from "./site.ts";

export default reviewWorker<Env, ExecutionContext>({ paths, within: withEnv, keys: keysOf as never, draw: (request, env, ctx) => handle(request as never, env as never, ctx) as Promise<never> });
