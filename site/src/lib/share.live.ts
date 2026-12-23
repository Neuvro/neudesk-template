// Share images on a page drawn when somebody visits: none is drawn for it (they're made at build), and the site-wide
// picture is the design file's, as in the package.
import design from "../content/share-images.json";
export const shareCard = (_page: unknown): null => null;
export const shareSite = (): { image: string } | null => {
  const site = (design as { site?: { image?: string | null } }).site;
  return site?.image ? { image: site.image } : null;
};
