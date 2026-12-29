// The site's regions (src/config/regions.json, named in neudesk.json localization.regions; Neudesk's site guide 10):
// every page is built once per region, the source region's at the root and each other under its prefix, with the same
// Neudesk keys; a region's words are its language's row in each content file (`inLanguage`, from
// @neudesk-app/astro/runtime). Never chosen by a visitor's country: the address says the region.
import config from "../config/regions.json";
import { localPath as inRegion, regionParam as paramOf } from "@neudesk-app/astro/runtime";

export type Region = { code: string; prefix: string; language: string; follows?: string };
export const REGIONS: readonly Region[] = config.regions;
export const SOURCE: Region = REGIONS[0]!;
for (const r of REGIONS) {
  if (!/^[a-z]{2,3}$/.test(r.code) || !/^\/([a-z]{2,3}\/)?$/.test(r.prefix) || !/^[a-z]{2,3}-[A-Z]{2}$/.test(r.language)) {
    throw new Error(`src/config/regions.json: ${JSON.stringify(r)} isn't a region (code, /prefix/, language such as en-GB)`);
  }
}
if (SOURCE.prefix !== "/") throw new Error("src/config/regions.json: the first region is the source, at /");

/** A site path in a region: `/work/` is `/uk/work/` in the UK. A file (`/files/report.pdf`, `/llms.txt`), of which there
 *  is one for every region, and addresses outside the site stay as they are. */
export const localPath = (href: string, r: Region): string => inRegion(href, r.prefix, /^\/files\/|\.[a-z0-9]+$/i);
/** A region's address for Astro's [...region] parameter: none for the source. */
export const regionParam = (r: Region) => paramOf(r.prefix);
