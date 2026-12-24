// A picture of media.dir in one of the site's sizes (./shapes.ts), made at build. A page drawn when somebody visits
// can't make one, so it takes them from the list the build leaves (./pictures.live.ts stands in there, integrations/live.mjs).
import { getImage } from "astro:assets";
import { image } from "./images";
import { SHAPES, type Shape, type Shown } from "./shapes";

/** Null only on a page drawn when somebody visits, for a picture the build didn't have; here it stops the build. */
export const pictureOf = async (file: string, shape: Shape): Promise<Shown | null> => {
  const { sizes: _, ...how } = SHAPES[shape];
  const made = await getImage({ src: image(file), ...how });
  return { src: made.src, width: Number(made.attributes["width"]), height: Number(made.attributes["height"]), type: "format" in how ? "image/jpeg" : "image/webp" };
};
