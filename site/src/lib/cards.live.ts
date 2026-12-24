// The share pictures of the pages drawn when somebody visits. A card is drawn at build (./cards.json.ts), so it's shown only
// while the page still says what the card was drawn from; after a change in Neudesk the page shares its own picture,
// until the site is built again.
import { unmarked } from "@neudesk-app/astro/runtime";
import design from "../content/share-images.json";
import { listOf } from "./listed.live";
import type { Card } from "./cards";
import type { Ask } from "./cards-ask";
export { cardAsk } from "./cards-ask";

const drawn = listOf<Record<string, { ask: string; card: Card }>>("/_live/cards.json");
export const cardOf = async (ask: Ask): Promise<Card | null> => {
  const one = (await drawn())[`${ask.region} ${ask.path}`];
  // On the review Worker each word carries Neudesk's key, which the list never has.
  const now = JSON.stringify(ask, (_, x: unknown) => (typeof x === "string" ? unmarked(x) : x));
  return one?.ask === now ? one.card : null;
};
export const siteShare = (): string | null => (design as { site?: { image?: string | null } }).site?.image ?? null;
