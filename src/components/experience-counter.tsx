"use client";

import { useEffect, useRef, useState } from "react";
import { loadGsap, prefersReducedMotion } from "@/lib/motion";
import { business } from "@/lib/site";

const yearsNow = () => new Date().getFullYear() - business.experienceSince;

/** Years since 2009, worked out from today's date in the visitor's browser and counted up once in view. */
export function ExperienceCounter() {
  const root = useRef<HTMLSpanElement>(null);
  const [years, setYears] = useState(yearsNow);

  useEffect(() => {
    const total = yearsNow();
    if (prefersReducedMotion()) return;
    let cancelled = false;
    let revert = () => {};
    void loadGsap().then(({ gsap }) => {
      if (cancelled || !root.current) return;
      const context = gsap.context(() => {
        const count = { value: 0 };
        gsap.to(count, {
          value: total, duration: 1.8, ease: "power3.out", snap: { value: 1 },
          onUpdate: () => setYears(count.value),
          scrollTrigger: { trigger: root.current, start: "top 85%", once: true },
        });
      });
      revert = () => context.revert();
    });
    return () => {
      cancelled = true;
      revert();
    };
  }, []);

  return (
    <p className="flex items-end gap-5">
      <span ref={root} aria-hidden suppressHydrationWarning className="font-display text-[clamp(6.5rem,4rem+11vw,13rem)] leading-[0.74] tracking-[-0.05em] tabular-nums">
        {years}
      </span>
      <span aria-hidden className="max-w-[12ch] pb-1 text-lead leading-snug">years of professional experience</span>
      <span className="sr-only" suppressHydrationWarning>{yearsNow()} years of professional experience, since {business.experienceSince}</span>
    </p>
  );
}
