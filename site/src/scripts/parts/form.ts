// The sample contact form is Neudesk's part, `form` from @neudesk-app/astro/parts, on the contact page's markup
// (src/pages/[...region]/contact.astro, src/components/ui/Field.astro): on send it checks each field by its own
// attributes, shows each error beside its field and a summary at the top (linking to each field in the site's link
// style, focus moved to it), or, when every field is right, says plainly that nothing was sent. The sample posts
// nowhere: its sender takes the form without a request, and nothing is stored. Errors, the summary and the message
// each open to their height, then fade and rise in (../motion/parts.ts, `formMotion`); reduced motion: they appear
// at rest. In the review build the form is a state (Neudesk's site guide 7.10), which the part answers: Neudesk's
// Editor shows every error with its summary (`errors`), the sent message (`sent`) or neither (`ready`) without sending
// anything, so their words can be changed in place.
import { form } from "@neudesk-app/astro/parts";
import { formMotion } from "../motion/parts";

export function sampleForms() {
  for (const el of document.querySelectorAll<HTMLFormElement>("[data-sample-form]")) {
    form(el, { motion: formMotion, linkClass: "link", send: async () => true });
  }
}
