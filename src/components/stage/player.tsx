"use client";

import { Pause, Play, RotateCcw } from "lucide-react";
import dynamic from "next/dynamic";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { SetName } from "./film";
import { canRender3D, pickQuality, type Quality } from "./quality";
import { SceneBoundary } from "./scene-boundary";

const StageScene = dynamic(() => import("./scene"), { ssr: false });
const SECONDS = 16;

type Status = "idle" | "loading" | "playing" | "paused" | "ended" | "unavailable";

/**
 * Plays one chapter of the 3D film over its still image. Nothing is downloaded
 * until the visitor presses the button.
 */
export function InstallationPlayer({ set, children }: { set: SetName; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const position = useRef(0);
  const drive = useMemo(() => ({ kind: "play", set, position }) as const, [set]);
  const [quality, setQuality] = useState<Quality | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [visible, setVisible] = useState(true);
  const live = status === "playing" || status === "paused" || status === "ended";

  useEffect(() => {
    if (!box.current) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry?.isIntersecting ?? true));
    observer.observe(box.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (status !== "playing" || !visible) return;
    let id = 0;
    let last = performance.now();
    const step = (now: number) => {
      position.current = Math.min(position.current + Math.min(now - last, 100) / 1000 / SECONDS, 1);
      last = now;
      if (position.current >= 1) setStatus("ended");
      else id = requestAnimationFrame(step);
    };
    id = requestAnimationFrame(step);
    return () => cancelAnimationFrame(id);
  }, [status, visible]);

  function press() {
    if (status === "playing") return setStatus("paused");
    if (status === "paused") return setStatus("playing");
    position.current = 0;
    if (status === "ended") return setStatus("playing");
    if (!canRender3D()) return setStatus("unavailable");
    setQuality(pickQuality());
    setStatus("loading");
  }

  const [text, Icon] = ({
    idle: ["Watch it being installed", Play],
    loading: ["Loading", Play],
    playing: ["Pause", Pause],
    paused: ["Continue", Play],
    ended: ["Watch again", RotateCcw],
    unavailable: ["3D is not available on this device", Play],
  } as const)[status];

  return (
    <div ref={box} className="relative mx-auto aspect-square w-full max-w-[min(100%,58svh)] overflow-hidden rounded-[var(--radius-card)] bg-slate shadow-float lg:max-w-none">
      {children}
      {quality && (
        <div className={`absolute inset-0 transition-opacity duration-500 ${live ? "" : "opacity-0"}`}>
          <SceneBoundary onError={() => setStatus("unavailable")}>
            <StageScene
              drive={drive}
              quality={quality}
              running={visible && status !== "paused"}
              onReady={() => setStatus("playing")}
            />
          </SceneBoundary>
        </div>
      )}
      <button
        type="button"
        onClick={press}
        disabled={status === "loading" || status === "unavailable"}
        className="absolute bottom-4 left-4 inline-flex min-h-12 items-center gap-2.5 rounded-full bg-frost px-5 font-ui font-semibold text-ink shadow-card transition-colors hover:bg-blush disabled:hover:bg-frost"
      >
        <Icon size={17} aria-hidden /> <span aria-live="polite">{text}</span>
      </button>
    </div>
  );
}
