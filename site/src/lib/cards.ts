// The share picture the design draws for a page (@neudesk-app/share-images), drawn at build. A page drawn when somebody
// visits has the one the build drew, while it still says what the page says (./cards.live.ts, integrations/live.mjs).
import { shareCard, shareSite } from "@neudesk-app/share-images/astro";
import type { Ask } from "./cards-ask";
export { cardAsk } from "./cards-ask";

export type Card = { src: string; width: number; height: number; alt: string };
export const cardOf = async (ask: Ask): Promise<Card | null> => shareCard(ask);
/** The site-wide share picture, or null. */
export const siteShare = (): string | null => shareSite()?.image ?? null;
