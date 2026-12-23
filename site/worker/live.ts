// The site's Worker while a collection is live (neudesk.json `live`): ./index.ts, with the pages that show its items drawn
// when somebody visits and kept in Cloudflare's cache until a publish. Access, the staging password and everything else the
// Worker checks run first, for every visitor. The build uses this entry by itself (integrations/live.mjs).
import { exports, WorkerEntrypoint } from "cloudflare:workers";
import { handle } from "@astrojs/cloudflare/handler";
import { livePages } from "@neudesk-app/content/pages";
import regions from "../src/config/regions.json";
import { site, type Env } from "./site.ts";

/** The same pages integrations/live.mjs names, by address, in every region. */
const paths = ["/sitemap.xml", ...regions.regions.flatMap(r => [r.prefix, `${r.prefix}journal/*`])];
const live = livePages<Env, ExecutionContext>({ paths, draw: (request, env, ctx) => handle(request as never, env as never, ctx) as Promise<never> });
const pages = () => (exports as unknown as { LivePages: Fetcher & { forget(): Promise<{ success: boolean }> } }).LivePages;

export class LivePages extends WorkerEntrypoint<Env> {
  override fetch(request: Request) { return live.draw(request, this.env, this.ctx); }
  forget() { return live.forget(this.ctx); }
}
export default live.behind(site(() => pages().forget()) as never, pages as never) as ExportedHandler<Env>;
