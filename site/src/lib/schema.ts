// The content's shape, checked at build: a missing field, a wrong type, a link the code can't resolve or markup the
// site doesn't allow fails the build, never production (Neudesk's site guide 3.9). Drafts Neudesk adds (empty fields,
// `status: "draft"`) are accepted and never shown.
import { z } from "astro/zod";
import { richProblem } from "@neudesk-app/astro/runtime";

const text = z.string();
/** Words a visitor reads, required once the item or page is shown. */
const words = text.min(1);
/** Rich text: only the markup the site allows (`richProblem`, @neudesk-app/astro/runtime). */
const rich = text.superRefine((v, ctx) => { const p = richProblem(v, { downloads: ["/files/"] }); if (p) ctx.addIssue({ code: "custom", message: p }); });
/** A date as the content writes it, 2026-11-01. */
const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "a date such as 2026-11-01");
/** A page's last address part, as Neudesk's address change writes it (guide 13.5). */
const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "lowercase letters, digits and single hyphens");
// ---------- Addresses (guide 3.12) ----------
// What Neudesk's link editor writes, by its own rules, so a link somebody chose there never stops a publish; anything
// else (http:, javascript:, //host, a name and password) fails the build. It checks that the page or the file is there.
const SPACE = /[\u0000-\u001f\u007f\s]/;
/** A site path: a page such as /work/ or /work/#questions, or a file the site serves such as /files/report.pdf. */
const isPath = (v: string): boolean => {
  const at = v.indexOf("#"), path = at < 0 ? v : v.slice(0, at);
  return /^\/(?!\/)/.test(path) && !/[\\?]|\.\./.test(path) && !SPACE.test(v) && (at < 0 || /^[A-Za-z0-9_-]+$/.test(v.slice(at + 1)));
};
/** A web address: https, on a host with a name (never a number), with no name and password before it. */
const isWeb = (v: string): boolean => {
  if (!/^https:/i.test(v) || v.includes("\\") || SPACE.test(v) || !URL.canParse(v)) return false;
  const { username, password, hostname } = new URL(v);
  return !username && !password && hostname.includes(".") && !/^\d+(\.\d+){3}$|^\[/.test(hostname);
};
/** An email, with a subject or not: whatever the person typed there, spaces and quotes included. */
const isEmail = (v: string): boolean => {
  const to = /^mailto:([^?]+)(?:\?|$)/i.exec(v)?.[1];
  try { return !!to && /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+$/.test(decodeURIComponent(to)); } catch { return false; }
};
const isPhone = (v: string): boolean => /^tel:\+?[0-9 -]+$/i.test(v) && /^\d{3,20}$/.test(v.replace(/\D/g, ""));
/** The editor takes `https:example.com` too, which a browser reads as a page of this site: written whole here. */
const whole = (v: string) => v.replace(/^https:\/*/i, "https://");
const sitePath = z.string().trim().refine(isPath, "a site path such as /work/");
const https = z.string().trim().refine(isWeb, "an https address such as https://www.example.com/").transform(whole);
/** An address outside the site: https, an email or a phone number. */
const outside = z.string().trim().refine(v => isWeb(v) || isEmail(v) || isPhone(v), "an https address, an email (mailto:name@example.com) or a phone number (tel:+1 555 0100)").transform(whole);
/** A link people may change, as a string: any of them, or a page or a file of the site. */
export const href = z.union([sitePath, outside]);

// ---------- Page settings (guide 13) ----------
const shareImage = z.object({ file: z.string().nullable() });
/** Every page file's settings. No limit on the length of a title or description here: `npm run check:seo` warns of
 *  one, while a limit in this file would fail the build and stop the publish of whoever wrote it in Neudesk. */
const pageMetaBase = z.object({
  seo_title: words, seo_description: words,
  share_title: text, share_description: text, share_image: shareImage,
  /** The share picture's alt text (Neudesk's Page settings, the `share_image_alt` slot); empty: the card's own, else the site's name. */
  share_image_alt: text,
  /** Whether the page is off the site (Neudesk's site guide, publishing 6.9): every build but the review build leaves it
   *  out. Only on a page that may come off (never the home page); Neudesk changes it with the links that point here. */
  hidden: z.boolean().optional(),
});
/** Indexing and canonical address (guide 13.8, 13.9): an empty canonical is the page itself. */
const search = z.object({ seo_noindex: z.boolean(), seo_canonical: z.union([z.literal(""), sitePath, https]) });
export const pageMeta = pageMetaBase.extend(search.shape);
export type PageMetaBase = z.infer<typeof pageMetaBase>;
export type PageMeta = z.infer<typeof pageMeta>;

// ---------- Links (guide 3.12) ----------
/** Navigation and buttons: the kind in `type`, the target in `to`. */
export const link = z.discriminatedUnion("type", [
  z.object({ type: z.literal("page"), to: z.string().min(1) }),
  z.object({ type: z.literal("project"), to: z.union([z.number().int().positive(), z.string().min(1)]) }),
  z.object({ type: z.literal("external"), to: outside }),
]);
export type Link = z.infer<typeof link>;
/** The footer: each kind keeps its target in a field of its own; a legal document by its key, never its address. */
export const footerLink = z.discriminatedUnion("type", [
  z.object({ type: z.literal("page"), page: z.string().min(1), anchor: z.string().regex(/^[A-Za-z0-9_-]+$/).optional() }),
  z.object({ type: z.literal("legal"), document: z.string().min(1) }),
  z.object({ type: z.literal("external"), url: outside }),
]);
export type FooterLink = z.infer<typeof footerLink>;

// ---------- Pages ----------
/** A button's named style, chosen in content (the component Button: style 1 filled, style 2 outlined). */
export const BUTTON_STYLES = ["style-1", "style-2"] as const;
const buttonStyle = z.enum(BUTTON_STYLES);
export type ButtonStyle = z.infer<typeof buttonStyle>;
/** A picture in media.dir, named by its path inside the folder (guide 11.1). */
const picture = z.string().regex(/^[a-z0-9\-/]+\.(webp|png|jpe?g|avif)$/, "a picture's path inside src/assets/img");
/** A video in media.dir (MP4 or WebM), named the same way (guide 11.13). */
const video = z.string().regex(/^[a-z0-9\-/]+\.(mp4|webm)$/, "a video's path inside src/assets/img");
const seconds = (max: number) => z.number().min(0).max(max);
/**
 * A field that shows a picture or a video (guide 11.13; `media.video` in neudesk.json names it): a picture's path, or an
 * object whose `file` is a picture or a video, beside the options the Media component reads. Neudesk changes only the
 * options the value holds, so each is written with its default.
 */
const media = z.union([picture, z.object({
  file: z.union([picture, video]),
  autoplay: z.boolean().default(false), muted: z.boolean().default(true), loop: z.boolean().default(false),
  /** Seconds of crossfade at the loop's seam (0: a plain loop). */
  fade: seconds(3).default(0),
  controls: z.boolean().default(false), inline: z.boolean().default(true),
  /** A picture shown before the video plays, and in its place for someone who asks for less motion. */
  poster: z.union([picture, z.literal("")]).default(""),
  /** Seconds: where it starts and ends (0: its own end). */
  start: seconds(3600).default(0), end: seconds(3600).default(0),
  fit: z.enum(["cover", "contain"]).default("cover"),
  /** The focal point, as CSS object-position: "<x>% <y>%". */
  focus: z.string().regex(/^(100|[1-9]?\d)% (100|[1-9]?\d)%$/).default("50% 50%"),
})]);
export type MediaValue = z.infer<typeof media>;
/** Whether the link beside it opens in a new tab (guide 3.12, `newTab` in neudesk.json): every link people may change has it. */
const newTab = z.boolean();

/** The sections a page can hold, each with its named variants (docs/kit/05-components.md section 4). */
export const SECTIONS = {
  hero: ["split", "centered"],
  logos: ["marquee", "grid"],
  features: ["grid", "tabs"],
  testimonials: ["carousel", "grid"],
  pricing: ["cards", "rows"],
  faq: ["accordion", "list"],
  cta: ["band", "split"],
  work: ["grid"],
  journal: ["grid"],
} as const;
export type SectionName = keyof typeof SECTIONS;
/** One entry of a page's sections list: which section, in which named variant. */
const ref = <N extends SectionName>(n: N) => z.object({ section: z.literal(n), variant: z.enum(SECTIONS[n]), hidden: z.boolean().optional() });
/** The page's sections in the order the file lists them, each at most once (its fields are named after it). */
const once = (list: { section: string }[], ctx: z.RefinementCtx) => {
  const seen = new Set<string>();
  for (const s of list) { if (seen.has(s.section)) ctx.addIssue({ code: "custom", message: `the ${s.section} section twice` }); seen.add(s.section); }
};

// Each section's fields, named after it (guide 3.3). Words sit in the source language's row, structure (pictures,
// links, styles) beside the rows; the loader merges them (`inLanguage`, from @neudesk-app/astro/runtime), so the
// schema reads one object per region.
const faqItem = z.object({ question: text, answer: text });
const hero = {
  hero_eyebrow: words, hero_title: words, hero_intro: words, hero_image: media, hero_image_alt: words,
  hero_cta: z.object({ label: words, link, new_tab: newTab, style: buttonStyle }),
  hero_secondary_label: words, hero_secondary_href: href, hero_secondary_new_tab: newTab, hero_secondary_style: buttonStyle,
};
const logos = {
  logos_title: words,
  logos_items: z.array(z.object({ logo: picture, logo_alt: words })).min(1),
};
const features = {
  features_title: words, features_intro: words,
  features_items: z.array(z.object({ title: words, body: words, image: picture, image_alt: words })).min(1),
};
const testimonials = {
  testimonials_title: words, testimonials_note: words,
  testimonials_items: z.array(z.object({ quote: words, name: words, role: words })).min(1),
};
const pricing = {
  pricing_title: words, pricing_intro: words, pricing_note: words, pricing_href: href, pricing_new_tab: newTab,
  pricing_plans: z.array(z.object({
    name: words, price: words, period: words, summary: words, features: z.array(words).min(1), cta_label: words, style: buttonStyle,
  })).min(1),
};
/** What one page has of its own in the questions (neudesk.json `components`, `own`): each empty until the page differs from
 *  globals/questions.json. A list with an item in it is the page's own whole. */
const faq = { own: z.object({ faq: z.object({ title: text, items: z.array(faqItem).max(12) }) }) };
/** The questions every page shows. A list Neudesk may change (neudesk.json `lists`, 1 to 12): an item with no words yet is
 *  accepted and not shown. */
export const questions = z.object({ title: words, items: z.array(faqItem).min(1).max(12) });
const cta = {
  cta_title: words, cta_intro: words,
  cta_primary: z.object({ label: words, href, new_tab: newTab, style: buttonStyle }),
  cta_secondary: z.object({ label: words, href, new_tab: newTab, style: buttonStyle }),
};
const work = { work_title: words, work_link_label: words };
// What the journal section shows from the posts (neudesk.json `queries`; Neudesk's site guide 3.16): its order, how many,
// a type to show only, and a post to show first. Neudesk checks each part against the contract when it's saved.
export const JOURNAL_SORTS = ["newest", "oldest", "title"] as const;
const journalQuery = z.object({
  sort: z.enum(JOURNAL_SORTS), count: z.number().int().min(1).max(6),
  filter: z.object({ type: z.union([z.literal(""), z.enum(["article", "release"])]) }).strict(),
  featured: z.string().regex(/^(\d+)?$/),
}).strict();
const journal = { journal_title: words, journal_link_label: words, journal_query: journalQuery };

const shared = [ref("hero"), ref("logos"), ref("features"), ref("testimonials"), ref("pricing"), ref("faq"), ref("cta")] as const;
export const homePage = pageMeta.extend({
  sections: z.array(z.discriminatedUnion("section", [...shared, ref("work"), ref("journal")])).min(1).superRefine(once), ...hero, ...logos, ...features, ...testimonials, ...pricing, ...faq, ...cta, ...work, ...journal,
});
export const landingPage = pageMeta.extend({
  sections: z.array(z.discriminatedUnion("section", [...shared])).min(1).superRefine(once), ...hero, ...logos, ...features, ...testimonials, ...pricing, ...faq, ...cta,
});
export type HomePage = z.infer<typeof homePage>;
export type LandingPage = z.infer<typeof landingPage>;
export const workPage = pageMeta.extend({ title: words, intro: words, back_label: words });
export const journalPage = pageMeta.extend({
  title: words, intro: words, back_label: words,
  type_labels: z.object({ article: words, release: words }),
});
export const documentsPage = pageMeta.extend({
  title: words, intro: words, download_label: words, empty_text: words,
  category_labels: z.object({ report: words, guide: words }),
});
export const legalPage = pageMeta.extend({ title: words, intro: words, updated_label: words, back_label: words, consent_id_label: words });
/** A form field's words: its label, a hint before the visitor gets it wrong (empty for none), and its error. */
const formField = z.object({ label: words, hint: text, error: words });
/** The contact page: a sample form that posts nowhere and says so (docs/kit/09-copy.md section 4). */
export const contactPage = pageMeta.extend({
  title: words, intro: words, form_note: words,
  fields: z.object({ name: formField, email: formField, message: formField }),
  submit_label: words, errors_title: words, sent_title: words, sent_body: words, email_intro: words,
});
/** The design system page (docs/kit/05-components.md section 6): internal, never indexed. */
export const systemPage = pageMeta.extend({
  title: words, intro: words, colors_title: words, contrast_label: words, on_accent_label: words,
  type_title: words, type_sample: words, space_title: words, radius_title: words, shadow_title: words,
  motion_title: words, motion_intro: words, play_label: words, values_title: words,
  components_title: words, components_intro: words,
  button_names: z.object({ "style-1": words, "style-2": words }), button_sample: words,
  // The building blocks (docs/kit/05-components.md section 4, Building blocks), each drawn live with sample words.
  blocks_title: words, blocks_intro: words,
  dialog: z.object({ name: words, open: words, title: words, body: words }),
  popover: z.object({ name: words, open: words, body: words }),
  tabs: z.object({ name: words, label: words, items: z.array(z.object({ title: words, body: words })).min(1) }),
  accordion: z.object({ name: words, items: z.array(z.object({ title: words, body: words })).min(1) }),
  carousel: z.object({ name: words, label: words, note: words, items: z.array(z.object({ title: words, body: words })).min(1) }),
  // The motion presets (docs/kit/07-motion.md section 11), each drawn live: what each kind does, and Replay.
  presets: z.object({
    title: words, intro: words, reduced: words, replay: words, sample: words,
    kinds: z.object({ enter: words, hover: words, scroll: words }),
  }),
});
export const notFoundPage = pageMetaBase.extend({ title: words, back_label: words });

// ---------- Globals ----------
/** Words the site's interactive parts say, wherever they are: the marquee's control, the carousel's names and buttons
 *  (and its Pause and Play when it plays by itself), a dialog's Close, a video's Pause and Play.
 *  `slide_position` keeps its placeholders, filled by the component: {n} and {count}. */
const ui = z.object({
  marquee_pause: words, marquee_play: words, carousel: words, slide: words,
  slide_position: words.refine(v => v.includes("{n}") && v.includes("{count}"), "keeps {n} and {count}"),
  previous: words, next: words, slides_pause: words, slides_play: words, close: words,
  /** A video that plays by itself: its Pause and Play (WCAG 2.2.2). */
  film_pause: words, film_play: words,
  /** Said to screen readers of a link that opens in a new tab (WCAG 2.2, 3.2.5). */
  new_tab: words,
});
export const site = z.object({
  lang: z.string().regex(/^[a-z]{2,3}(-[A-Z]{2})?$/), name: words, skip_link: words, email: z.email(), ui,
  /** The region links' label, and each region's name by its code (src/config/regions.json). */
  regions_label: words, region_names: z.record(z.string().regex(/^[a-z]{2,8}$/), words),
});
/** A menu's links are lists Neudesk may change (neudesk.json `lists`): one with no words yet is accepted and not shown. */
export const navigation = z.object({ label: words, items: z.array(z.object({ label: text, link, new_tab: newTab })) });
export const footer = z.object({
  label: words, note: words,
  columns: z.array(z.object({ heading: words, links: z.array(z.object({ label: text, link: footerLink, new_tab: newTab })) })),
});

// ---------- Collections ----------
/** A draft Neudesk adds has empty fields: accepted, never shown (guide 3.6). */
const draft = z.looseObject({ id: z.number().int().positive(), status: z.literal("draft") });
const itemsOf = <T extends z.ZodType>(item: T) => z.object({ items: z.array(z.union([item, draft])) });

const project = z.object({
  id: z.number().int().positive(), status: z.literal("published"), slug,
  title: words, summary: words, cover: words, cover_alt: text, body: rich,
  /** Left empty, a search engine is given the title and the summary (`itemMeta`, lib/content.ts). */
  seo_title: text, seo_description: text,
});
export const projects = itemsOf(project);
export type Project = z.infer<typeof project>;

export const POST_TYPES = ["article", "release"] as const;
const post = project.extend({ type: z.enum(POST_TYPES), date: day });
export const posts = itemsOf(post);
export type Post = z.infer<typeof post>;

const legalDocument = z.object({
  id: z.number().int().positive(), key: z.string().regex(/^[a-z0-9-]+$/), status: z.literal("published"), slug,
  title: words, updated: day, body: rich, seo_title: words, seo_description: words,
});
export const legalDocuments = itemsOf(legalDocument);
export type LegalDocument = z.infer<typeof legalDocument>;

export const DOCUMENT_CATEGORIES = ["report", "guide"] as const;
/** A file in the downloads folder (public/files/), named as Neudesk names the files it adds (guide 11.12). */
const documentFile = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*\.pdf$/, "a PDF's name in public/files/");
const document = z.object({
  id: z.number().int().positive(), status: z.literal("published"),
  title: words, date: day, category: z.enum(DOCUMENT_CATEGORIES), file: documentFile,
});
export const documents = itemsOf(document);
export type Document = z.infer<typeof document>;

// ---------- The consent file (neudesk.json `consent`; Neudesk's site contract, consent-2.md: format 2) ----------
// The whole file is Neudesk's (its cookie manager writes it). Read here only for what the site draws: the banner's words
// and categories, and the cookie policy page's address. Its rules are @neudesk-app/consent's: the head script stops the
// build on a file that isn't format 2, and `neudesk consent scan` (CI) checks it with what the build loads and stores.
const categoryId = z.string().regex(/^[a-z0-9-]{1,40}$/);
const consentRow = z.object({
  languages_code: z.string(),
  title: words, body: words, accept: words, reject: words, choose: words, save: words, reopen: words,
  policy_link: words, gpc: words, reloading: words, optout: words.optional(),
  labels: z.record(categoryId, z.object({ name: words, description: words })),
});
export const consentFile = z.object({
  consent: z.literal(2), version: z.number().int().positive(),
  categories: z.array(z.object({ id: categoryId, required: z.boolean().optional() })).min(1).max(20),
  policy: z.object({ page: sitePath, write: z.enum(["neudesk", "own"]) }),
  translations: z.array(consentRow).min(1),
});
export type ConsentFile = z.infer<typeof consentFile>;
