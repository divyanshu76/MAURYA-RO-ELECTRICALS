"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { REDUCED } from "@/lib/motion";
import { canRender3D, pickQuality, type Quality } from "./quality";
import { SceneBoundary } from "./scene-boundary";

const StageScene = dynamic(() => import("./scene"), { ssr: false });

/**
 * Hosts the home page's 3D canvas behind its chapters. `data-live` hides the stills;
 * `data-flat` shortens the chapters when a device cannot show the film.
 */
export function StageShell({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const drive = useMemo(() => ({ kind: "scroll", stage: root }) as const, []);
  const [flat, setFlat] = useState(false);
  const [quality, setQuality] = useState<Quality | null>(null);
  const [ready, setReady] = useState(false);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const element = root.current;
    const reduced = window.matchMedia(REDUCED);
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (!element || reduced.matches) return;
    if (connection?.saveData || typeof WebGL2RenderingContext === "undefined") {
      element.dataset.flat = "true";
      return;
    }

    let begun = false;
    let timer = 0;
    const begin = () => {
      if (begun) return;
      begun = true;
      if (canRender3D()) setQuality(pickQuality());
      else setFlat(true);
    };
    // The still matches the opening shot, so the scene can wait for the first sign of interest
    // (or a few idle seconds) and leave the page responsive while it loads.
    const events = ["pointermove", "pointerdown", "touchstart", "scroll", "keydown"] as const;
    const schedule = () => {
      timer = window.setTimeout(begin, 3500);
    };
    events.forEach((name) => window.addEventListener(name, begin, { once: true, passive: true }));
    if (document.readyState === "complete") schedule();
    else window.addEventListener("load", schedule, { once: true });

    const stop = () => {
      if (reduced.matches) {
        setQuality(null);
        setReady(false);
      }
    };
    reduced.addEventListener("change", stop);
    const observer = new IntersectionObserver(([entry]) => setVisible(entry?.isIntersecting ?? true));
    observer.observe(element);
    return () => {
      window.clearTimeout(timer);
      events.forEach((name) => window.removeEventListener(name, begin));
      window.removeEventListener("load", schedule);
      reduced.removeEventListener("change", stop);
      observer.disconnect();
    };
  }, []);

  return (
    <div ref={root} data-stage data-live={ready || undefined} data-flat={flat || undefined} className="group/stage relative bg-slate">
      <div className="pointer-events-none absolute inset-0 z-[1] opacity-0 transition-opacity duration-700 group-data-[live]/stage:opacity-100">
        <div className="sticky top-0 h-svh overflow-hidden">
          {quality && (
            <SceneBoundary>
              <StageScene drive={drive} quality={quality} running={visible} onReady={() => setReady(true)} />
            </SceneBoundary>
          )}
        </div>
      </div>
      <div className="relative z-[2]">{children}</div>
    </div>
  );
}
