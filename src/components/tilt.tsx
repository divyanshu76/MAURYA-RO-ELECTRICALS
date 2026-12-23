"use client";

import { domAnimation, LazyMotion, m, useReducedMotion, useSpring } from "framer-motion";
import type { PointerEvent, ReactNode } from "react";

const spring = { stiffness: 160, damping: 20, mass: 0.6 };

/** Leans a card towards the pointer. Children with `translateZ` separate into layers. Mouse only. */
export function Tilt({ children, className = "", max = 6 }: { children: ReactNode; className?: string; max?: number }) {
  const reduced = useReducedMotion();
  const rotateX = useSpring(0, spring);
  const rotateY = useSpring(0, spring);

  function handleMove(event: PointerEvent<HTMLDivElement>) {
    if (reduced || event.pointerType !== "mouse") return;
    const box = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    rotateY.set(x * max * 2);
    rotateX.set(-y * max * 2);
    event.currentTarget.style.setProperty("--shine", `${(x + 0.5) * 100}%`);
  }
  function handleLeave() {
    rotateX.set(0);
    rotateY.set(0);
  }

  return (
    <LazyMotion features={domAnimation}>
      <m.div
        className={className}
        style={{ rotateX, rotateY, transformPerspective: 1200, transformStyle: "preserve-3d" }}
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
      >
        {children}
      </m.div>
    </LazyMotion>
  );
}
