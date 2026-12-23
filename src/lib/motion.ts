/** Central animation settings. GSAP handles scroll, Framer Motion handles interface state. */
export const motion = {
  ease: { gsap: "expo.out", css: [0.16, 1, 0.3, 1] as const },
  duration: { title: 1.15, text: 0.95, image: 1.3, card: 1.05 },
  stagger: { line: 0.09, item: 0.09 },
  /** Elements start revealing when their top crosses this line of the viewport. */
  start: "top 88%",
  spring: { type: "spring", stiffness: 380, damping: 34 } as const,
};

export const REDUCED = "(prefers-reduced-motion: reduce)";
export const prefersReducedMotion = () => window.matchMedia(REDUCED).matches;

/** GSAP is loaded once, on demand, and shared by every scroll effect. */
export async function loadGsap() {
  const [{ gsap }, { ScrollTrigger }] = await Promise.all([import("gsap"), import("gsap/ScrollTrigger")]);
  gsap.registerPlugin(ScrollTrigger);
  return { gsap, ScrollTrigger };
}
