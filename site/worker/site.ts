// The site's Worker, composed from Neudesk's parts: what both entries (./index.ts, files alone; ./live.ts, with pages
// drawn when somebody visits) have in common, so a collection can go live with nothing else to set up.
import { siteWorker, type SiteEnv } from "@neudesk-app/worker";
import { content, type ContentEnv } from "@neudesk-app/content/server";
import { media, type MediaEnv } from "@neudesk-app/media/server";

export type Env = SiteEnv & ContentEnv & MediaEnv;

/** `forget` has the pages with live items asked for again after a publish. */
export const site = (forget: () => Promise<{ success: boolean }>) => siteWorker<Env>({ features: [content({ forget }), media()] });
