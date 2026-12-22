// The design system page's motion rows: Play runs the row's dot across the track with that row's duration and ease
// (CSS, src/pages/system.astro), and back on the next press. Reduced motion: it moves at once.
export function motionDemos() {
  for (const button of document.querySelectorAll<HTMLButtonElement>("[data-motion-play]")) {
    const row = button.closest<HTMLElement>("[data-motion-row]")!;
    button.addEventListener("click", () => {
      const on = !row.hasAttribute("data-on");
      row.toggleAttribute("data-on", on);
      button.setAttribute("aria-pressed", String(on));
    });
  }
}
