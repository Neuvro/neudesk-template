// Reduced motion, asked at the moment of each change (the visitor may switch it while the page is open).
export const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
