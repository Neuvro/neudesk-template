// The design system page's motion presets (src/pages/system.astro, docs/kit/07-motion.md section 11): Replay plays an
// enter preset's sample again, its own CSS animation restarted from the start (the preset itself needs no script).
// Under reduced motion the preset has no animation and Replay isn't shown,
// but in Neudesk's Editor, whose still canvas shows the buttons when asked (its site guide 7.10), to change their words.
import { onState } from "@neudesk-app/astro/parts";

export function motionPresets() {
  const list = document.querySelector<HTMLElement>("[data-presets]");
  if (list) onState(list, option => { list.dataset.buttons = option; });
  for (const button of document.querySelectorAll<HTMLButtonElement>("[data-motion-replay]")) {
    const sample = document.getElementById(button.getAttribute("aria-controls") ?? "");
    if (!sample) continue;
    button.addEventListener("click", () => {
      for (const a of sample.getAnimations()) { a.cancel(); a.play(); }
    });
  }
}
