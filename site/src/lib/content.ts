// The only code that knows content files and field names. Every loader validates its file (./schema.ts) and returns
// the values with their Neudesk keys (`<file>#<field>`, `<collection>@<id>#<field>`), so components never build a key.
// It also holds the site's pages in order (the manifest's order and the sitemap's) and resolves every typed link by a
// page's ref or an item's id or key, never by words a person changes (Neudesk's site guide 3.12). Every page is built
// once per region (./regions.ts): its words are its region's language row, its links its region's addresses.
import * as S from "./schema";
import { inLanguage, isHidden, queryOf, saysHidden, unmarked } from "@neudesk-app/astro/runtime";
import { REGIONS, SOURCE, localPath, type Region } from "./regions";
export { REGIONS, SOURCE, localPath, regionParam, type Region } from "./regions";
import homeJson from "../content/pages/home.json";
import landingJson from "../content/pages/landing.json";
import systemJson from "../content/pages/system.json";
import contactJson from "../content/pages/contact.json";
import workJson from "../content/pages/work.json";
import journalJson from "../content/pages/journal.json";
import documentsJson from "../content/pages/documents.json";
import legalJson from "../content/pages/legal.json";
import notFoundJson from "../content/pages/404.json";
import siteJson from "../content/globals/site.json";
import navJson from "../content/globals/navigation.json";
import questionsJson from "../content/globals/questions.json";
import footerJson from "../content/globals/footer.json";
import projectsJson from "../content/projects.json";
import postsJson from "../content/posts.json";
import legalDocumentsJson from "../content/legal-documents.json";
import documentsItemsJson from "../content/documents.json";
import consentJson from "../content/consent.json";

const keysOf = <T extends object>(file: string, data: T) =>
  Object.fromEntries(Object.keys(data).map(f => [f, `${file}#${f}`])) as { [K in keyof T]: string };
/** The language every file's words are written in first (neudesk.json `content.languages.source`): the source region's. */
export const SOURCE_LANGUAGE = SOURCE.language;
type Issue = { path: PropertyKey[]; message: string; errors?: Issue[][] };
/** What's wrong in words. A value that may be one of several shapes (a draft or a published item) is read as the shape it's nearest to. */
const said = (i: Issue, at: PropertyKey[] = []): string[] => {
  const path = [...at, ...i.path], near = i.errors?.filter(e => e.length).sort((a, b) => a.length - b.length)[0];
  return near ? near.flatMap(n => said(n, path)) : [`${path.join(".") || "the file"}: ${i.message}`];
};
/** A schema's answer, or an error that names the file, its language and each field that's wrong. */
const checked = <T>(schema: { parse(v: unknown): T }, value: unknown, where: string): T => {
  try { return schema.parse(value); } catch (e) {
    const issues = (e as { issues?: Issue[] }).issues;
    throw new Error(`src/content/${where}: ${issues?.flatMap(i => said(i)).join("; ") ?? String(e)}`);
  }
};
const load = <T extends object>(file: string, schema: { parse(v: unknown): T }, json: unknown, language = SOURCE_LANGUAGE) => {
  const data = checked(schema, inLanguage(file, json, language, SOURCE_LANGUAGE), `${file} (${language})`);
  return { data, key: keysOf(file, data), file };
};
/** A file's value keys by path (`items.2.link`, `faq_items.0.question`). */
export const pathKey = (file: string) => (path: string) => `${file}#${path}`;

// ---------- Pages and globals ----------
/** A page file in each region's language, checked by its schema in every one. */
const inEach = <T extends object>(file: string, schema: { parse(v: unknown): T }, json: unknown) => {
  const by = new Map(REGIONS.map(r => [r.code, load(file, schema, json, r.language)]));
  return (r: Region) => by.get(r.code)!;
};
const homeIn = inEach("pages/home.json", S.homePage, homeJson);
const landingIn = inEach("pages/landing.json", S.landingPage, landingJson);
const contactIn = inEach("pages/contact.json", S.contactPage, contactJson);
const workIn = inEach("pages/work.json", S.workPage, workJson);
const journalIn = inEach("pages/journal.json", S.journalPage, journalJson);
const documentsIn = inEach("pages/documents.json", S.documentsPage, documentsJson);
const legalIn = inEach("pages/legal.json", S.legalPage, legalJson);
/** The questions, the same on every page but for what a page has of its own (`own.faq` in its file). */
const questionsIn = inEach("globals/questions.json", S.questions, questionsJson);
/** A region's page files. */
export const pagesIn = (r: Region) => ({
  home: homeIn(r), landing: landingIn(r), contact: contactIn(r), work: workIn(r), journal: journalIn(r),
  documentsPage: documentsIn(r), legal: legalIn(r),
});
/** The pages that may come off the site (guide 6.9): their file says `hidden`, the same in every region. The home page
 *  never does. A page off the site has no route in any build but the review build, which keeps it for Neudesk. */
export type HideablePage = "landing" | "contact" | "work" | "journal" | "documents" | "legal";
const HIDEABLE: Record<HideablePage, () => { data: { hidden?: boolean | undefined } }> = {
  landing: () => landingIn(SOURCE), contact: () => contactIn(SOURCE), work: () => workIn(SOURCE), journal: () => journalIn(SOURCE),
  documents: () => documentsIn(SOURCE), legal: () => legalIn(SOURCE),
};
/** Whether this build leaves a page out (a page ref, `landing`). */
export const pageOff = (ref: string): boolean => ref in HIDEABLE && isHidden(HIDEABLE[ref as HideablePage]().data);
/** Whether a page's file says it's off the site, in every build: the review build keeps such a page, marked
 *  (`ndHidden`), and leaves it out of what Neudesk never reads, the sitemap, as production does. */
export const pageSaysOff = (ref: string): boolean => ref in HIDEABLE && saysHidden(HIDEABLE[ref as HideablePage]().data);
/** The regions a page is built in: none when it's off the site. */
export const regionsOf = (ref: HideablePage): readonly Region[] => (pageOff(ref) ? [] : REGIONS);
/** Pages built once, at the root: the design system page and the page-not-found page (served for every region). */
export const system = load("pages/system.json", S.systemPage, systemJson);
export const notFound = load("pages/404.json", S.notFoundPage, notFoundJson);
/** A nested value's key in a page file: `keyAt(home, "hero_cta.label")`. */
export const keyAt = (page: { file: string }, path: string) => `${page.file}#${path}`;
export const site = load("globals/site.json", S.site, siteJson);
for (const r of REGIONS) if (!site.data.region_names[r.code]) throw new Error(`globals/site.json: no name for the region ${r.code}`);
if (site.data.lang !== SOURCE.language) throw new Error(`globals/site.json: lang is ${site.data.lang}, the source region's language is ${SOURCE.language}`);
export const navigation = { data: checked(S.navigation, navJson, "globals/navigation.json"), key: pathKey("globals/navigation.json") };
export const footer = { data: checked(S.footer, footerJson, "globals/footer.json"), key: pathKey("globals/footer.json") };


// ---------- Collections: only published items are shown ----------
const isPublished = <T extends { status: string }>(x: T | { status: "draft" }): x is T => x.status === "published";
const itemKey = (collection: string, id: number) => (field: string) => `${collection}@${id}#${field}`;
const newestFirst = (a: { date: string; id: number }, b: { date: string; id: number }) => b.date.localeCompare(a.date) || b.id - a.id;

export const projects = checked(S.projects, projectsJson, "projects.json").items.filter(isPublished<S.Project>)
  .map(p => ({ data: p, key: itemKey("projects", p.id), path: `/work/${p.slug}/` }));
export const posts = checked(S.posts, postsJson, "posts.json").items.filter(isPublished<S.Post>).sort(newestFirst)
  .map(p => ({ data: p, key: itemKey("posts", p.id), path: `/journal/${p.slug}/` }));
export const legalDocuments = checked(S.legalDocuments, legalDocumentsJson, "legal-documents.json").items.filter(isPublished<S.LegalDocument>)
  .map(d => ({ data: d, key: itemKey("legal-documents", d.id), path: `/legal/${d.slug}/` }));
/** Documents in the downloads folder (neudesk.json `downloads`, public/files/), each linked as it is. That each file is
 *  there is checked at build by downloads() (@neudesk-app/redirects). */
export const FILES = "/files/";
export const documents = checked(S.documents, documentsItemsJson, "documents.json").items.filter(isPublished<S.Document>).sort(newestFirst)
  .map(d => ({ data: d, key: itemKey("documents", d.id), href: `${FILES}${d.file}` }));

for (const [name, list] of [["projects", projects], ["posts", posts], ["legal-documents", legalDocuments]] as const) {
  const seen = new Set<string>();
  for (const x of list) {
    if (seen.has(x.data.slug)) throw new Error(`${name}: the address ${x.path} twice`);
    seen.add(x.data.slug);
  }
}

// ---------- Pages by ref, and typed links (guide 3.12) ----------
/** The pages a typed link may name, by the `ref` the manifest gives each. */
export const PAGES = { home: "/", landing: "/landing/", contact: "/contact/", work: "/work/", journal: "/journal/", documents: "/documents/", legal: "/legal/" } as const;
export type PageRef = keyof typeof PAGES;
const pageHref = (ref: string): string => {
  const h = (PAGES as Record<string, string>)[ref];
  if (!h) throw new Error(`No page with ref ${ref}`);
  return h;
};
/** A link the code makes to one of the site's pages: null while the page is off the site (guide 6.9), so nothing leads to a
 *  page that isn't there. The review build keeps it, `hidden`, for `ndHidden` to mark. */
export const linkTo = (ref: PageRef, r: Region) => (pageOff(ref) ? null : { href: localPath(PAGES[ref], r), hidden: pageSaysOff(ref) });

/** Navigation and buttons: `{ type, to }`, in the region's addresses. */
export const hrefOf = (l: S.Link, r: Region): string => {
  if (l.type === "external") return l.to;
  if (l.type === "page") return localPath(pageHref(l.to), r);
  const p = projects.find(x => String(x.data.id) === String(l.to));
  if (!p) throw new Error(`No published project ${l.to}`);
  return localPath(p.path, r);
};
/** The footer: each kind's target in its own field; a legal document by its key. */
export const footerHrefOf = (l: S.FooterLink, r: Region): string => {
  if (l.type === "external") return l.url;
  if (l.type === "page") return localPath(pageHref(l.page), r) + (l.anchor ? `#${l.anchor}` : "");
  const d = legalDocuments.find(x => x.data.key === l.document);
  if (!d) throw new Error(`No published legal document with key ${l.document}`);
  return localPath(d.path, r);
};
/** The attributes of a link that opens in a new tab, none for one that opens in this one; its description is the layout's. */
export const NEW_TAB_NOTE = "new-tab-note";
export const opens = (newTab: boolean) => (newTab ? { target: "_blank", rel: "noopener", "aria-describedby": NEW_TAB_NOTE } : {});
// Every link resolves at build, in every region, or the build fails.
for (const r of REGIONS) {
  for (const it of navigation.data.items) hrefOf(it.link, r);
  for (const c of footer.data.columns) for (const it of c.links) footerHrefOf(it.link, r);
  hrefOf(homeIn(r).data.hero_cta.link, r);
  hrefOf(landingIn(r).data.hero_cta.link, r);
}

// ---------- The site's pages, in order ----------
/** Every page, in the site's own order (home first, each section's detail pages after it, the 404 last): the
 *  manifest's order and the sitemap's. `noindex` pages stay out of the sitemap, and so does a page off the site (`off`, the
 *  same in both builds), which only the review build builds. */
const regionRoutes = (r: Region) => {
  const p = pagesIn(r);
  return [
    { path: "/", noindex: p.home.data.seo_noindex },
    { path: "/work/", noindex: p.work.data.seo_noindex, off: pageSaysOff("work") },
    ...projects.map(x => ({ path: x.path, noindex: false })),
    { path: "/journal/", noindex: p.journal.data.seo_noindex, off: pageSaysOff("journal") },
    ...posts.map(x => ({ path: x.path, noindex: false })),
    { path: "/documents/", noindex: p.documentsPage.data.seo_noindex, off: pageSaysOff("documents") },
    { path: "/landing/", noindex: p.landing.data.seo_noindex, off: pageSaysOff("landing") },
    { path: "/contact/", noindex: p.contact.data.seo_noindex, off: pageSaysOff("contact") },
    { path: "/legal/", noindex: p.legal.data.seo_noindex, off: pageSaysOff("legal") },
    ...legalDocuments.map(x => ({ path: x.path, noindex: false })),
  ].map(x => ({ path: localPath(x.path, r), noindex: x.noindex, off: "off" in x && !!x.off, region: r.code }));
};
/** Every region's pages (the source region's first), then the design system page, then the 404. */
export const routes: { path: string; noindex: boolean; off?: boolean; region: string }[] = [
  ...REGIONS.flatMap(regionRoutes),
  { path: "/system/", noindex: system.data.seo_noindex, region: SOURCE.code },
  { path: "/404.html", noindex: true, region: SOURCE.code },
];
export const orderOf = (path: string): number => {
  const i = routes.findIndex(r => r.path === path);
  if (i < 0) throw new Error(`Not in the route table: ${path}`);
  return i;
};

// ---------- Page settings, for the layout's head and the manifest's meta units (guide 7.6, 13) ----------
export type Slot = "title" | "description" | "share_title" | "share_description" | "share_image" | "share_image_alt" | "slug" | "canonical" | "noindex" | "hidden";
export type Meta = {
  values: { title: string; description: string; shareTitle: string; shareDescription: string; shareImage: string | null; shareImageAlt: string; noindex: boolean; canonical: string; hidden?: boolean };
  keys: Partial<Record<Slot, string>>;
  /** Share images (Neudesk's `shareImages`): the collection a detail page is an item of, and the item's own picture, which
   *  a share image layout may draw and which is the page's share picture when it gets no card. A page's own
   *  `share_image` (`values.shareImage` on a page file) comes before it, and after the card unless the page keeps its own. */
  collection?: string;
  picture?: string | null;
};
type PageFile = { data: S.PageMetaBase & Partial<Pick<S.PageMeta, "seo_noindex" | "seo_canonical">>; key: Record<string, string> };
/** A page file's settings; indexing and the canonical address only where the file has them. */
export const metaOf = (p: PageFile): Meta => {
  const k = p.key, search = p.data.seo_noindex !== undefined;
  return {
    values: {
      title: p.data.seo_title, description: p.data.seo_description, shareTitle: p.data.share_title,
      shareDescription: p.data.share_description, shareImage: p.data.share_image.file, shareImageAlt: p.data.share_image_alt,
      noindex: p.data.seo_noindex ?? false, canonical: p.data.seo_canonical ?? "", hidden: p.data.hidden === true,
    },
    keys: {
      title: k["seo_title"]!, description: k["seo_description"]!, share_title: k["share_title"]!,
      share_description: k["share_description"]!, share_image: k["share_image"]!, share_image_alt: k["share_image_alt"]!,
      ...(search ? { noindex: k["seo_noindex"]!, canonical: k["seo_canonical"]! } : {}),
      ...(p.data.hidden !== undefined ? { hidden: k["hidden"]! } : {}),
    },
  };
};
/** A detail page's settings: its item's title and description for search, or its own title and summary where those are
 *  empty, its address from the item's slug (guide 13.5); its picture (a cover) is its share picture unless a share image
 *  layout draws a card for it. */
export const itemMeta = (x: { data: { title: string; summary?: string; seo_title: string; seo_description: string }; key: (f: string) => string }, picture: string | null, collection: string): Meta => ({
  values: { title: x.data.seo_title || x.data.title, description: x.data.seo_description || (x.data.summary ?? ""), shareTitle: "", shareDescription: "", shareImage: null, shareImageAlt: "", noindex: false, canonical: "" },
  keys: { title: x.key("seo_title"), description: x.key("seo_description"), slug: x.key("slug") },
  collection, picture,
});

// ---------- Sections (docs/kit/05-components.md section 4) ----------
// Each section component takes one view: its words, pictures, links and styles, each value with its Neudesk key, from
// the page that holds it. Fields are named after the section (`hero_title`), the same on every page that has it.
export type SectionsPage = ReturnType<typeof homeIn> | ReturnType<typeof landingIn>;
export type Field<T = string> = { value: T; key: string };
export type Picture = { file: string; alt: string; key: string };
/** A field that shows a picture or a video (guide 11.13), with the options the Media component reads. */
export type MediaOptions = Exclude<S.MediaValue, string>;
export type Media = Picture & { options: MediaOptions | null };
/** A media value as the Media component takes it: a picture's path on its own, or the object with its options. */
const mediaOf = (p: { file: string }, path: string, value: S.MediaValue, alt: string): Media =>
  typeof value === "string" ? { file: value, alt, key: keyAt(p, path), options: null } : { file: value.file, alt, key: keyAt(p, path), options: value };
/** A link that looks like a button: its words, where it goes and whether in a new tab, its link's key (declared in neudesk.json), its style and
 *  its style's key (a style variant, `styles` in neudesk.json: Neudesk's editor offers the button's named styles). */
export type Action = { label: Field; href: string; newTab: boolean; linkKey: string; style: S.ButtonStyle; styleKey: string };
const field = <T>(p: { file: string }, path: string, value: T): Field<T> => ({ value, key: keyAt(p, path) });
/** Items that have words (one Neudesk added before its words were typed isn't shown), each with its place in the list. */
const shown = <T>(items: T[], has: (x: T) => boolean) => items.map((item, i) => ({ item, i })).filter(({ item }) => has(item));

export const heroView = (p: SectionsPage, r: Region) => {
  const d = p.data;
  return {
    eyebrow: field(p, "hero_eyebrow", d.hero_eyebrow),
    title: field(p, "hero_title", d.hero_title),
    intro: field(p, "hero_intro", d.hero_intro),
    image: mediaOf(p, "hero_image", d.hero_image, d.hero_image_alt),
    actions: [
      { label: field(p, "hero_cta.label", d.hero_cta.label), href: hrefOf(d.hero_cta.link, r), newTab: d.hero_cta.new_tab, linkKey: keyAt(p, "hero_cta.link"), style: d.hero_cta.style, styleKey: keyAt(p, "hero_cta.style") },
      { label: field(p, "hero_secondary_label", d.hero_secondary_label), href: localPath(d.hero_secondary_href, r), newTab: d.hero_secondary_new_tab, linkKey: keyAt(p, "hero_secondary_href"), style: d.hero_secondary_style, styleKey: keyAt(p, "hero_secondary_style") },
    ] satisfies Action[],
  };
};
export const logosView = (p: SectionsPage) => ({
  title: field(p, "logos_title", p.data.logos_title),
  items: p.data.logos_items.map((x, i): Picture => ({ file: x.logo, alt: x.logo_alt, key: keyAt(p, `logos_items.${i}.logo`) })),
});
export const featuresView = (p: SectionsPage) => ({
  title: field(p, "features_title", p.data.features_title),
  intro: field(p, "features_intro", p.data.features_intro),
  items: p.data.features_items.map((x, i) => ({
    title: field(p, `features_items.${i}.title`, x.title),
    body: field(p, `features_items.${i}.body`, x.body),
    image: { file: x.image, alt: x.image_alt, key: keyAt(p, `features_items.${i}.image`) } satisfies Picture,
  })),
});
export const testimonialsView = (p: SectionsPage) => ({
  title: field(p, "testimonials_title", p.data.testimonials_title),
  note: field(p, "testimonials_note", p.data.testimonials_note),
  items: p.data.testimonials_items.map((x, i) => ({
    quote: field(p, `testimonials_items.${i}.quote`, x.quote),
    name: field(p, `testimonials_items.${i}.name`, x.name),
    role: field(p, `testimonials_items.${i}.role`, x.role),
  })),
});
export const pricingView = (p: SectionsPage, r: Region) => ({
  title: field(p, "pricing_title", p.data.pricing_title),
  intro: field(p, "pricing_intro", p.data.pricing_intro),
  note: field(p, "pricing_note", p.data.pricing_note),
  plans: p.data.pricing_plans.map((x, i) => ({
    name: field(p, `pricing_plans.${i}.name`, x.name),
    price: field(p, `pricing_plans.${i}.price`, x.price),
    period: field(p, `pricing_plans.${i}.period`, x.period),
    summary: field(p, `pricing_plans.${i}.summary`, x.summary),
    features: x.features.map((w, j) => field(p, `pricing_plans.${i}.features.${j}`, w)),
    action: { label: field(p, `pricing_plans.${i}.cta_label`, x.cta_label), href: localPath(p.data.pricing_href, r), newTab: p.data.pricing_new_tab, linkKey: keyAt(p, "pricing_href"), style: x.style, styleKey: keyAt(p, `pricing_plans.${i}.style`) } satisfies Action,
  })),
});
/** The questions a page shows: its own value where it has one, the shared one everywhere else, each with the key of the file it
 *  came from. A list is the page's own whole or not at all. */
export const faqView = (p: SectionsPage, r: Region) => {
  const main = questionsIn(r), own = p.data.own.faq;
  const from = own.items.length ? { page: p, at: "own.faq.items", items: own.items } : { page: main, at: "items", items: main.data.items };
  return {
    title: own.title.trim() ? field(p, "own.faq.title", own.title) : field(main, "title", main.data.title),
    listKey: keyAt(from.page, from.at),
    items: shown(from.items, x => !!(x.question.trim() && x.answer.trim())).map(({ item, i }) => ({
      i, key: keyAt(from.page, `${from.at}.${i}`),
      question: field(from.page, `${from.at}.${i}.question`, item.question),
      answer: field(from.page, `${from.at}.${i}.answer`, item.answer),
    })),
  };
};
export const ctaView = (p: SectionsPage, r: Region) => ({
  title: field(p, "cta_title", p.data.cta_title),
  intro: field(p, "cta_intro", p.data.cta_intro),
  actions: (["cta_primary", "cta_secondary"] as const).map((f): Action => ({
    label: field(p, `${f}.label`, p.data[f].label), href: localPath(p.data[f].href, r), newTab: p.data[f].new_tab, linkKey: keyAt(p, `${f}.href`), style: p.data[f].style, styleKey: keyAt(p, `${f}.style`),
  })),
});
export const workView = (r: Region) => {
  const home = homeIn(r);
  return {
    title: field(home, "work_title", home.data.work_title),
    link: { label: field(home, "work_link_label", home.data.work_link_label), to: linkTo("work", r) },
    projects: projects.map(p => ({ ...p, href: localPath(p.path, r) })),
  };
};
export const journalView = (r: Region) => {
  const home = homeIn(r), journal = journalIn(r);
  return {
    title: field(home, "journal_title", home.data.journal_title),
    link: { label: field(home, "journal_link_label", home.data.journal_link_label), to: linkTo("journal", r) },
    // The posts the page's query asks for (neudesk.json `queries`): its order, how many, a type, a post first.
    queryKey: keyAt(home, "journal_query"),
    posts: queryOf(posts, home.data.journal_query, { id: p => String(p.data.id), date: p => p.data.date, title: p => unmarked(p.data.title), field: (p, name) => (name === "type" ? p.data.type : undefined) })
      .map(p => ({ ...p, href: localPath(p.path, r) })),
    typeLabel: (t: S.Post["type"]) => field(journal, `type_labels.${t}`, journal.data.type_labels[t]),
  };
};
/** The words of the site's interactive parts (globals/site.json `ui`), each with its key. */
export const uiView = () => {
  const u = site.data.ui;
  const f = (k: keyof typeof u) => field(site, `ui.${k}`, u[k]);
  return {
    marqueePause: f("marquee_pause"), marqueePlay: f("marquee_play"), carousel: f("carousel"), slide: f("slide"),
    slidePosition: f("slide_position"), previous: f("previous"), next: f("next"),
    slidesPause: f("slides_pause"), slidesPlay: f("slides_play"), close: f("close"),
    filmPause: f("film_pause"), filmPlay: f("film_play"),
  };
};
/** A placeholder template filled: `fill("{n} of {count}", { n: 1, count: 3 })`. The words shown are no longer the
 *  value as it is, so they carry no key (`unmarked`): the template's own key is on the element that holds it. */
export const fill = (template: string, values: Record<string, string | number>) =>
  unmarked(template).replace(/\{(\w+)\}/g, (m, k: string) => (k in values ? String(values[k]) : m));

// ---------- The cookie banner (neudesk.json `consent`, Neudesk's site guide 16, format 2) ----------
/** The whole consent file, for the head script, the runtime's data block and the cookie policy's tables
 *  (@neudesk-app/astro/consent), which read it themselves. */
export const consentRaw: unknown = consentJson;
/** The banner for a page: its language's own row of words (format 2: every row holds every word, nothing filled from
 *  another language) and the categories in the file's order. Its words carry no Neudesk keys: Neudesk changes them only
 *  in its cookie manager. Which rule a visitor gets, and what each category does there, is the runtime's. */
export const consentFor = (r: Region) => {
  const c = S.consentFile.parse(consentJson);
  const w = c.translations.find(t => t.languages_code === r.language);
  if (!w) throw new Error(`consent.json: no row for ${r.language}`);
  const policy = legalDocuments.find(d => d.path === c.policy.page);
  if (!policy) throw new Error(`consent.json: the policy page ${c.policy.page} isn't a published legal document`);
  return {
    policy: { href: localPath(c.policy.page, r), label: w.policy_link, page: c.policy.page, write: c.policy.write },
    categories: c.categories.map(cat => {
      const label = w.labels[cat.id];
      if (!label) throw new Error(`consent.json: no words for the ${cat.id} category in the ${r.language} row`);
      return { id: cat.id, required: cat.required === true, ...label };
    }),
    words: {
      title: w.title, body: w.body, accept: w.accept, reject: w.reject, choose: w.choose, save: w.save, reopen: w.reopen,
      optout: w.optout ?? null, gpc: w.gpc, reloading: w.reloading,
    },
  };
};

// ---------- The building blocks on the design system page (docs/kit/05-components.md section 4) ----------
/** The design system page's samples of the building blocks: each value with its key. */
export const blocksView = () => {
  const d = system.data;
  const f = (path: string, value: string): Field => ({ value, key: keyAt(system, path) });
  const items = (name: "tabs" | "accordion" | "carousel") =>
    d[name].items.map((x, i) => ({ title: f(`${name}.items.${i}.title`, x.title), body: f(`${name}.items.${i}.body`, x.body) }));
  return {
    title: f("blocks_title", d.blocks_title), intro: f("blocks_intro", d.blocks_intro),
    dialog: { name: f("dialog.name", d.dialog.name), open: f("dialog.open", d.dialog.open), title: f("dialog.title", d.dialog.title), body: f("dialog.body", d.dialog.body) },
    popover: { name: f("popover.name", d.popover.name), open: f("popover.open", d.popover.open), body: f("popover.body", d.popover.body) },
    tabs: { name: f("tabs.name", d.tabs.name), label: f("tabs.label", d.tabs.label), items: items("tabs") },
    accordion: { name: f("accordion.name", d.accordion.name), items: items("accordion") },
    carousel: { name: f("carousel.name", d.carousel.name), label: f("carousel.label", d.carousel.label), note: f("carousel.note", d.carousel.note), items: items("carousel") },
  };
};
/** An id for a building block's parts, from the key of the value that names it: the same on every build, unique on
 *  the page because keys are (`pages/system.json#dialog.open` is `kit-pages-system-json-dialog-open`). */
export const idOf = (key: string) => `kit-${key.replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "")}`;
