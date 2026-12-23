"use client";

import { useEffect, useRef } from "react";
import { loadGsap, prefersReducedMotion } from "@/lib/motion";

const steps = [
  { title: "Send the details", text: "Call, or message on WhatsApp with a photo, your location and what you want installed." },
  { title: "Talk it through", text: "We ask what we need to know and fix a time to see the place." },
  { title: "Agree the work", text: "You hear what will be installed and what it will cost before work starts." },
  { title: "Install and test", text: "The circuit, tap or purifier is run in front of you, so you can see it working." },
];

/** A wire energised by scrolling: it runs across on wide screens and down on phones, waking each step it reaches. */
export function Process() {
  const root = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const list = root.current;
    if (!list) return;
    const items = [...list.querySelectorAll<HTMLElement>("li")];
    if (prefersReducedMotion()) {
      items.forEach((item) => item.setAttribute("data-on", ""));
      list.style.setProperty("--p", "1");
      return;
    }
    let cancelled = false;
    let revert = () => {};
    void loadGsap().then(({ gsap, ScrollTrigger }) => {
      if (cancelled) return;
      const context = gsap.context(() => {
        ScrollTrigger.create({
          trigger: list,
          start: "top 78%",
          end: () => (window.innerWidth >= 1024 ? "top 22%" : "bottom 62%"),
          scrub: 0.5,
          animation: gsap.fromTo(list, { "--p": 0 }, { "--p": 1, ease: "none" }),
          onUpdate: ({ progress }) => {
            items.forEach((item, i) => item.toggleAttribute("data-on", progress >= (i / items.length) * 0.98 + 0.02));
          },
        });
      });
      revert = () => context.revert();
    });
    return () => {
      cancelled = true;
      revert();
    };
  }, []);

  const wire = "absolute rounded-full";
  return (
    <ol ref={root} style={{ "--p": 0 } as React.CSSProperties} className="relative mt-14 grid gap-6 pl-16 lg:mt-20 lg:grid-cols-4 lg:gap-6 lg:pl-0 lg:pt-20">
      <span aria-hidden className={`${wire} bottom-8 left-[1.35rem] top-4 w-1 bg-frost/25 lg:bottom-auto lg:left-0 lg:right-0 lg:top-6 lg:h-1 lg:w-auto`} />
      <span
        aria-hidden
        className={`${wire} bottom-8 left-[1.35rem] top-4 w-1 origin-top bg-blush [transform:scaleY(var(--p))] lg:bottom-auto lg:left-0 lg:right-0 lg:top-6 lg:h-1 lg:w-auto lg:origin-left lg:[transform:scaleX(var(--p))]`}
      />
      {steps.map((step, index) => (
        <li
          key={step.title}
          className="group relative rounded-[var(--radius-card)] bg-deep p-7 transition-[transform,background-color,color] duration-700 ease-glide data-[on]:bg-frost data-[on]:text-ink lg:min-h-[17rem] lg:p-8 lg:[transform:perspective(900px)_translateY(28px)_rotateX(10deg)] lg:data-[on]:[transform:perspective(900px)]"
        >
          <span
            aria-hidden
            className="absolute -left-16 top-5 grid size-12 place-items-center rounded-full bg-deep font-ui text-lg font-bold text-frost ring-4 ring-slate transition-colors duration-500 group-data-[on]:bg-blush group-data-[on]:text-ink lg:-top-20 lg:left-7 lg:translate-y-0.5"
          >
            {index + 1}
          </span>
          <h3 className="font-display text-[2rem] font-normal leading-none">{step.title}</h3>
          <p className="mt-4">{step.text}</p>
        </li>
      ))}
    </ol>
  );
}
