// What a page's share picture is drawn from, the same on a built page and on one drawn when somebody visits.
import { site, type Meta, type Region } from "./content";

export const cardAsk = (meta: Meta, path: string, region: Region) => {
  const v = meta.values;
  return {
    path, region: region.code, collection: meta.collection ?? null, handSet: !!v.shareImage, noindex: v.noindex || path === "/404.html",
    values: {
      seo_title: v.title, share_title: v.shareTitle, seo_description: v.description, share_description: v.shareDescription,
      site_name: site.data.name, share_image_alt: v.shareImageAlt, image: meta.picture ?? null, collection: meta.collection ?? null,
    },
  };
};
export type Ask = ReturnType<typeof cardAsk>;
