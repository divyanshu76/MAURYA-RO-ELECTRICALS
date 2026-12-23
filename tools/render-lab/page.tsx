"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useMemo, useRef, useState } from "react";
import type { SetName } from "@/components/stage/film";
import { QUALITY } from "@/components/stage/quality";
import StageScene from "@/components/stage/scene";

/** Shows one finished set full screen, for saving the still images. See README, "The 3D story". */
function Lab() {
  const set = (useSearchParams().get("still") ?? "wiring") as SetName;
  const position = useRef(1);
  const drive = useMemo(() => ({ kind: "play", set, position }) as const, [set]);
  const [ready, setReady] = useState(false);
  return (
    <div data-ready={ready || undefined} className="fixed inset-0 z-[100] bg-slate">
      <StageScene drive={drive} quality={QUALITY.high} running onReady={() => setReady(true)} />
    </div>
  );
}

export default function RenderLab() {
  return <Suspense><Lab /></Suspense>;
}
