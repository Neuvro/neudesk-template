// The pictures of the pages drawn when somebody visits, in every size, by path: such a page can't make one. Only those the
// pages and the published posts name, because every visitor could ask for this list, and a picture nothing shows yet stays
// off the site. Built only while a collection is live (integrations/live.mjs).
import type { APIRoute } from "astro";
import { names } from "./images";
import { pagesIn, projects, REGIONS } from "./content";
import { pictureOf } from "./pictures";
import { all } from "./posts";
import { SHAPES, type Shape } from "./shapes";
import design from "../content/share-images.json";

const said = new Set<unknown>();
const read = (x: unknown): void => { if (x && typeof x === "object") Object.values(x).forEach(read); else said.add(x); };

export const prerender = true;
export const GET: APIRoute = async () => {
  read([REGIONS.map(r => { const { home, journal } = pagesIn(r); return [home.data, journal.data]; }), [...projects, ...(await all())].map(p => p.data), design]);
  const rows = await Promise.all(names.filter(n => said.has(n)).map(async file =>
    [file, Object.fromEntries(await Promise.all((Object.keys(SHAPES) as Shape[]).map(async s => [s, await pictureOf(file, s)] as const)))] as const));
  return new Response(JSON.stringify(Object.fromEntries(rows)), { headers: { "Content-Type": "application/json" } });
};
