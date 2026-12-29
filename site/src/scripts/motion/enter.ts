// Where a load-in starts: as the block's top passes 92% of the window's height, or at the page's end for a block so near
// it that its top never gets there (a last line under a short footer would stay clear for good).
import { ScrollTrigger } from "gsap/ScrollTrigger";

export const enters = (self: ScrollTrigger) => {
  const top = self.trigger!.getBoundingClientRect().top + self.scroll();
  return Math.min(top - innerHeight * 0.92, ScrollTrigger.maxScroll(window) - 1);
};
