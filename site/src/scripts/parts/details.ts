// The accordion building block (src/components/ui/Accordion.astro): the browser's own <details> opens and closes by
// itself, by keyboard and from find in page. This makes the change move: each item's height eases from wherever it is
// (a second press mid-way turns it back from there), its words fade in a beat after and out quickly, the mark turns
// (CSS, on `data-state`). Only one open at a time where the items share a `name`: this closes the others itself, so they
// ease shut too. Arrow keys, Home and End move between the titles. The site's motion (../motion/parts.ts); reduced
// motion: the same states at once.
import { motionOf } from "@neudesk-app/astro/parts";
import { accordionMotion } from "../motion/parts";

export function detailsAccordions() {
  for (const root of document.querySelectorAll<HTMLElement>("[data-kit-accordion]")) mount(root);
}

function mount(root: HTMLElement) {
  const items = [...root.querySelectorAll<HTMLDetailsElement>(":scope > details")];
  const parts = items.map(d => ({ d, summary: d.querySelector("summary")!, body: d.querySelector<HTMLElement>("[data-details-body]")!, name: d.name }));
  // The browser would close the others at once: the group is kept here instead, so they ease shut.
  for (const p of parts) p.d.removeAttribute("name");
  const isOpen = (d: HTMLDetailsElement) => (d.dataset.state ? d.dataset.state === "open" : d.open);
  const set = (i: number, open: boolean) => {
    const p = parts[i]!, m = motionOf(accordionMotion), words = p.body.firstElementChild as HTMLElement | null;
    if (isOpen(p.d) === open) return;
    m.stop(p.body, ...(words ? [words] : []));
    const from = p.d.open ? p.body.getBoundingClientRect().height : 0;
    p.d.dataset.state = open ? "open" : "closed";
    if (open) {
      p.d.open = true;
      m.fold(p.body, true, from, () => {});
      if (words) m.fade(words, true, undefined, true);
      if (p.name) parts.forEach((q, j) => { if (j !== i && q.name === p.name) set(j, false); });
      return;
    }
    if (words) m.fade(words, false);
    m.fold(p.body, false, from, () => {
      if (p.d.dataset.state !== "closed") return;
      p.d.open = false;
      // Its words back at rest, so find in page, opening it, shows them.
      if (words) { words.style.removeProperty("opacity"); words.style.removeProperty("visibility"); }
    });
  };
  parts.forEach((p, i) => {
    p.summary.addEventListener("click", e => { e.preventDefault(); set(i, !isOpen(p.d)); });
    // Opened by the browser itself (find in page): its state follows, at once.
    p.d.addEventListener("toggle", () => {
      if (p.d.open && p.d.dataset.state === "closed") p.d.dataset.state = "open";
      if (p.d.open && p.name) parts.forEach((q, j) => { if (j !== i && q.name === p.name) set(j, false); });
    });
  });
  root.addEventListener("keydown", e => {
    const at = parts.findIndex(p => p.summary === document.activeElement);
    if (at < 0) return;
    const last = parts.length - 1;
    const to = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: last }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    parts[to < 0 ? last : to > last ? 0 : to]!.summary.focus();
  });
}
