// The dialog building block (src/components/ui/Dialog.astro): the browser's own modal <dialog>, which makes the rest
// of the page inert and closes on Escape. This adds what it leaves to the site: opening it where the browser has no
// invoker commands (`commandfor`), Tab kept inside it (from the last control back to the first, and the other way),
// a click outside it closing it where the browser has no `closedby`, focus back on the button that opened it, and the
// page behind held still: smooth scrolling moves it by script, which `overflow: hidden` doesn't stop.
// Its motion is CSS (the component's style, from the motion tokens).
import { getLenis } from "../motion/smooth";
const FOCUSABLE = "a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex='-1'])";
const invokers = () => typeof HTMLButtonElement !== "undefined" && "commandForElement" in HTMLButtonElement.prototype;
const lightDismiss = () => typeof HTMLDialogElement !== "undefined" && "closedBy" in HTMLDialogElement.prototype;

export function dialogs() {
  for (const root of document.querySelectorAll<HTMLElement>("[data-kit-dialog]")) mount(root);
}

function mount(root: HTMLElement) {
  const button = root.querySelector<HTMLButtonElement>("[data-dialog-open]");
  const box = root.querySelector<HTMLDialogElement>("dialog");
  if (!button || !box) return;
  let opener: HTMLElement | null = null;
  // Its `open` attribute says it, whichever way it opened or closed.
  new MutationObserver(() => { if (box.open) getLenis()?.stop(); else getLenis()?.start(); }).observe(box, { attributeFilter: ["open"] });
  // Who opened it, whichever way it opened (the button's own command, this script, the browser).
  button.addEventListener("click", () => {
    opener = button;
    if (!invokers() && !box.open) box.showModal();
  });
  box.addEventListener("keydown", e => {
    if (e.key !== "Tab") return;
    const all = [...box.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(el => el.offsetParent !== null || el === document.activeElement);
    const first = all[0], last = all.at(-1);
    if (!first || !last) return;
    if (e.shiftKey && (document.activeElement === first || !box.contains(document.activeElement))) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
  // A click on the dialog itself, not its box's contents, is a click on the backdrop.
  if (!lightDismiss()) box.addEventListener("click", e => { if (e.target === box) box.close(); });
  box.addEventListener("close", () => {
    const back = opener ?? button;
    opener = null;
    if (back.isConnected && document.activeElement !== back) back.focus();
  });
}
