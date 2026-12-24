// The mark that tells Neudesk an element is one of the site's components (neudesk.json `components`), so its Editor can show
// each by itself and say which pages have it. In the review build only: every other build carries nothing.
import { REVIEW } from "@neudesk-app/astro/runtime";
import contract from "../../../neudesk.json";

const NAMES = new Set(contract.components.map(c => c.name));
/** `name`: its name in neudesk.json. `look`: which of its looks this one is, for a component with a `style`. */
export const component = (name: string, look?: string): Record<string, string> => {
  if (!NAMES.has(name)) throw new Error(`neudesk.json names no component ${name}`);
  return REVIEW ? { "data-nd-component": name, ...(look ? { "data-nd-variant": look } : {}) } : {};
};
