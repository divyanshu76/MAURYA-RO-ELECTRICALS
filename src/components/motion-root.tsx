"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { loadGsap, motion, prefersReducedMotion } from "@/lib/motion";

/**
 * Site-wide scroll choreography. Markup opts in with attributes, so pages stay server components:
 *   data-reveal="title"  lines rise through a mask
 *   data-reveal="text"   fades in with a slight rise
 *   data-reveal="image"  opens from a rounded mask while the picture settles
 *   data-reveal="cards"  children arrive one after another with a little depth
 *   data-reveal="list"   children fade up in sequence
 *   data-parallax="40"   drifts by that many pixels across the viewport
 *   data-draw            SVG path (pathLength 1) draws with scroll
 * Anything already on screen when this starts is left alone, so nothing flashes, and
 * without JavaScript or with reduced motion everything is simply visible.
 */
export function MotionRoot() {
  const pathname = usePathname();

  useEffect(() => {
    if (prefersReducedMotion()) return;
    let cancelled = false;
    let revert = () => {};

    void (async () => {
      const [{ gsap, ScrollTrigger }, { SplitText }] = await Promise.all([loadGsap(), import("gsap/SplitText")]);
      await document.fonts.ready;
      if (cancelled) return;
      gsap.registerPlugin(SplitText);
      const { duration, stagger, ease, start } = motion;

      const context = gsap.context(() => {
        gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((element) => {
          if (element.getBoundingClientRect().top < window.innerHeight * 0.92) return;
          const scrollTrigger = { trigger: element, start, once: true };
          switch (element.dataset.reveal) {
            case "title":
              SplitText.create(element, {
                type: "lines",
                mask: "lines",
                linesClass: "line",
                autoSplit: true,
                onSplit: (split) => {
                  split.masks.forEach((mask) => mask.classList.add("line-mask"));
                  return gsap.from(split.lines, {
                    yPercent: 115, duration: duration.title, ease: ease.gsap, stagger: stagger.line, scrollTrigger,
                  });
                },
              });
              break;
            case "image": {
              const picture = element.querySelector("img");
              gsap.fromTo(
                element,
                { clipPath: "inset(16% 9% 16% 9% round 5rem)" },
                { clipPath: "inset(0% 0% 0% 0% round 2.5rem)", duration: duration.image, ease: ease.gsap, scrollTrigger, clearProps: "clipPath" },
              );
              if (picture) gsap.from(picture, { scale: 1.16, duration: duration.image * 1.2, ease: ease.gsap, scrollTrigger, clearProps: "transform" });
              break;
            }
            case "cards":
              gsap.from(element.children, {
                y: 70, rotationX: -9, opacity: 0, transformPerspective: 1100, transformOrigin: "50% 100%",
                duration: duration.card, ease: ease.gsap, stagger: stagger.item, scrollTrigger, clearProps: "transform,opacity",
              });
              break;
            case "list":
              gsap.from(element.children, {
                y: 26, opacity: 0, duration: duration.text, ease: ease.gsap, stagger: stagger.item * 0.8, scrollTrigger, clearProps: "transform,opacity",
              });
              break;
            default:
              gsap.from(element, { y: 28, opacity: 0, duration: duration.text, ease: ease.gsap, scrollTrigger, clearProps: "transform,opacity" });
          }
        });

        gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((element) => {
          const distance = Number(element.dataset.parallax) || 40;
          gsap.fromTo(element, { y: distance }, {
            y: -distance, ease: "none",
            scrollTrigger: { trigger: element.parentElement, start: "top bottom", end: "bottom top", scrub: 0.6 },
          });
        });

        gsap.utils.toArray<SVGPathElement>("[data-draw]").forEach((path) => {
          gsap.fromTo(path, { strokeDasharray: 1, strokeDashoffset: 1 }, {
            strokeDashoffset: 0, ease: "none",
            scrollTrigger: { trigger: path.ownerSVGElement, start: "top 90%", end: path.dataset.draw || "bottom 70%", scrub: 0.6 },
          });
        });
      });
      ScrollTrigger.refresh();
      revert = () => context.revert();
    })();

    return () => {
      cancelled = true;
      revert();
    };
  }, [pathname]);

  return null;
}
