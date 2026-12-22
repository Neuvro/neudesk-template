// The tabs building block (src/components/ui/Tabs.astro): stacked in its markup, so it reads whole without this. This
// makes each panel the tab panel of its tab (role, label, a stop for Tab), hides all but the chosen one, and mounts
// Neudesk's `tabs` part (@neudesk-app/astro/parts) with the site's motion: the highlight slides, the panels crossfade,
// the box eases to the new height. Reduced motion: the same states at once.
import { tabs } from "@neudesk-app/astro/parts";
import { motion } from "../motion/parts";

export function kitTabs() {
  for (const root of document.querySelectorAll<HTMLElement>("[data-kit-tabs]")) {
    const list = [...root.querySelectorAll<HTMLElement>("[role=tab]")];
    const chosen = Math.max(0, list.findIndex(t => t.getAttribute("aria-selected") === "true"));
    list.forEach((t, i) => {
      const panel = document.getElementById(t.getAttribute("aria-controls") ?? "");
      if (!panel) return;
      panel.setAttribute("role", "tabpanel");
      panel.setAttribute("aria-labelledby", t.id);
      panel.tabIndex = 0;
      panel.hidden = i !== chosen;
    });
    tabs(root, motion);
    root.dataset.ready = "";
  }
}
