// The popover building block (src/components/ui/Popover.astro): the browser's own popover opens, closes and gives
// focus back by itself. Where the browser has no CSS anchor positioning, this places the panel under its button (its
// start edge on the button's, above it where there's no room below), again on scroll and resize while it's open.
const anchored = () => typeof CSS !== "undefined" && CSS.supports("anchor-name: --a");

export function popovers() {
  if (anchored()) return;
  for (const root of document.querySelectorAll<HTMLElement>("[data-kit-popover]")) mount(root);
}

function mount(root: HTMLElement) {
  const button = root.querySelector<HTMLElement>("[data-popover-open]");
  const panel = root.querySelector<HTMLElement>("[popover]");
  if (!button || !panel) return;
  // The gap between them: the space token the anchored layout uses (--spacing-8).
  const gap = () => parseFloat(getComputedStyle(root).getPropertyValue("--spacing-8")) || 0;
  const place = () => {
    const GAP = gap();
    const b = button.getBoundingClientRect(), p = panel.getBoundingClientRect();
    const below = b.bottom + GAP + p.height <= window.innerHeight;
    const top = below ? b.bottom + GAP : Math.max(GAP, b.top - GAP - p.height);
    const left = Math.min(Math.max(GAP, b.left), window.innerWidth - GAP - p.width);
    Object.assign(panel.style, { position: "fixed", inset: "auto", top: `${top}px`, left: `${left}px` });
  };
  const follow = () => place();
  panel.addEventListener("toggle", e => {
    if ((e as ToggleEvent).newState === "open") {
      place();
      window.addEventListener("scroll", follow, { passive: true });
      window.addEventListener("resize", follow);
    } else {
      window.removeEventListener("scroll", follow);
      window.removeEventListener("resize", follow);
    }
  });
}
