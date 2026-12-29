// Motion values for GSAP, from the generated tokens (the same numbers tokens.css gives CSS).
import { gsap } from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { duration, ease as curves, stagger as staggers, distance, speed } from "../../lib/tokens";
gsap.registerPlugin(CustomEase);

export const ease = {
  out: CustomEase.create("out", curves.out.join(",")),
  inout: CustomEase.create("inout", curves.inout.join(",")),
  pop: CustomEase.create("pop", curves.pop.join(",")),
};
const s = (ms: number) => ms / 1000;
export const dur = Object.fromEntries(Object.entries(duration).map(([k, v]) => [k, s(v)])) as { [K in keyof typeof duration]: number };
export const stagger = { each: s(staggers.each), cap: s(staggers.cap) };
export { distance, speed };
