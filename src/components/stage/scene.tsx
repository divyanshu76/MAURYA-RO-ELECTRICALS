"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef, type RefObject } from "react";
import * as THREE from "three";
import { cameraAt, CHAPTERS, type CameraFrame, type SetName } from "./film";
import type { Quality } from "./quality";
import { World } from "./world";

/** What moves the film: the page's scroll position, or a player that runs one chapter. */
export type Drive =
  | { kind: "scroll"; stage: RefObject<HTMLElement | null> }
  | { kind: "play"; set: SetName; position: RefObject<number> };

interface Stop {
  element: HTMLElement;
  top: number;
  /** Scroll distance for which the chapter stays pinned. */
  length: number;
  marks: number[];
}

const measureStops = (stage: HTMLElement): Stop[] =>
  [...stage.querySelectorAll<HTMLElement>("[data-chapter]")].map((element) => {
    const rect = element.getBoundingClientRect();
    return {
      element,
      top: rect.top + window.scrollY,
      length: Math.max(rect.height - window.innerHeight, 1),
      marks: (element.dataset.chapter ?? "").split(",").map(Number),
    };
  });

/** Turns scroll into a film position: travel up to each chapter, then work through it while it is pinned. */
function filmAt(stops: Stop[], y: number): number {
  let film = 0;
  let from = 0;
  for (const { top, length } of stops) {
    film += THREE.MathUtils.clamp((y - from) / Math.max(top - from, 1), 0, 1) + THREE.MathUtils.clamp((y - top) / length, 0, 1);
    from = top + length;
  }
  return film;
}

/** Lights the matching line of text beside the scene. Writes only when the step changes. */
function markSteps(stops: Stop[], film: number) {
  stops.forEach(({ element, marks }, i) => {
    const chapter = film - (i * 2 + 1);
    let step = 0;
    marks.forEach((mark, index) => { if (chapter >= mark) step = index; });
    if (element.dataset.step !== String(step)) element.dataset.step = String(step);
  });
}

function Film({ drive, quality, running, onReady }: StageSceneProps) {
  const get = useThree((state) => state.get);
  const world = useRef<World | null>(null);
  const stops = useRef<Stop[]>([]);
  const film = useRef<number | null>(null);
  const intro = useRef(1);
  const clock = useRef(0);
  const compiled = useRef(false);
  const announced = useRef(false);
  const active = useRef(0);
  const frame = useRef<CameraFrame>({ target: new THREE.Vector3(), radius: 1, azimuth: 0, elevation: 0 });
  const sample = useRef({ time: 0, frames: 0, dpr: 0 });

  // Build the rooms one after another, then compile every shader in the background before drawing.
  useEffect(() => {
    const { gl, scene, camera } = get();
    const built = new World(gl, scene, quality, drive.kind === "play" ? drive.set : undefined);
    world.current = built;
    const steps = built.steps();
    let timer = 0;
    let alive = true;
    const finish = () => {
      if (!alive || compiled.current) return;
      compiled.current = true;
      active.current = performance.now();
      get().invalidate();
    };
    const next = () => {
      const step = steps.shift();
      if (step) {
        step();
        timer = window.setTimeout(next, 30);
        return;
      }
      // If a driver never reports back, draw anyway: slower to appear, but never stuck.
      timer = window.setTimeout(finish, 4000);
      gl.compileAsync(scene, camera).then(finish, finish);
    };
    timer = window.setTimeout(next, 0);
    return () => {
      alive = false;
      compiled.current = false;
      window.clearTimeout(timer);
      world.current = null;
      built.dispose();
    };
  }, [get, quality, drive]);

  useEffect(() => {
    if (drive.kind !== "scroll" || !drive.stage.current) return;
    const element = drive.stage.current;
    const measure = () => { stops.current = measureStops(element); };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [drive]);

  // Full frame rate while something moves, half for idle water, and nothing at all after a long rest.
  useEffect(() => {
    if (!running) return;
    let id = 0;
    let tick = 0;
    let y = window.scrollY;
    const wake = () => { active.current = performance.now(); };
    const loop = (now: number) => {
      id = requestAnimationFrame(loop);
      if (window.scrollY !== y) {
        y = window.scrollY;
        active.current = now;
      }
      if (!compiled.current) return;
      const idle = (now - active.current) / 1000;
      tick += 1;
      if (idle < 1.2 || !announced.current || (idle < quality.restAfter && tick % 2 === 0)) get().invalidate();
    };
    id = requestAnimationFrame(loop);
    window.addEventListener("resize", wake);
    window.addEventListener("pointerdown", wake, { passive: true });
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener("resize", wake);
      window.removeEventListener("pointerdown", wake);
    };
  }, [running, quality, get]);

  useFrame(({ camera, size, setDpr }, delta) => {
    const scenery = world.current;
    if (!scenery || !compiled.current) return;
    const step = Math.min(delta, 0.05);
    clock.current += step;
    const { damp, degToRad, lerp } = THREE.MathUtils;

    let position: number;
    if (drive.kind === "play") position = CHAPTERS[drive.set] + drive.position.current;
    else {
      const goal = filmAt(stops.current, window.scrollY);
      position = film.current === null ? goal : damp(film.current, goal, 5.5, step);
      if (Math.abs(position - goal) < 0.0004) position = goal;
      markSteps(stops.current, position);
    }
    film.current = position;
    if (scenery.update(position, clock.current)) active.current = performance.now();

    if (drive.kind === "scroll" && announced.current) intro.current = damp(intro.current, 0, 1.7, step);
    if (drive.kind === "play") intro.current = 0;

    // Fit the subject into the space the copy leaves free: right half on wide screens, upper half on tall ones.
    const view = cameraAt(position, frame.current);
    const perspective = camera as THREE.PerspectiveCamera;
    const solo = drive.kind === "play";
    const wide = size.width >= 1024 || (size.width >= 560 && size.width / size.height >= 1.3);
    const room = solo
      ? Math.min(size.height, size.width) * 0.94
      : wide ? Math.min(size.height * 0.88, size.width * 0.54) : Math.min(size.height * 0.44, size.width * 1.02);
    const azimuth = view.azimuth + intro.current * 0.3;
    const elevation = view.elevation + intro.current * 0.09;
    const distance = (view.radius * size.height) / (room * Math.tan(degToRad(perspective.fov / 2))) + intro.current * 1.2;
    camera.position.set(
      view.target.x + Math.sin(azimuth) * Math.cos(elevation) * distance,
      view.target.y + Math.sin(elevation) * distance,
      view.target.z + Math.cos(azimuth) * Math.cos(elevation) * distance,
    );
    camera.lookAt(view.target);
    const shiftX = wide && !solo ? -size.width * 0.235 : 0;
    const shiftY = solo ? 0 : wide ? -size.height * 0.03 : size.height * 0.185;
    perspective.setViewOffset(size.width, size.height, shiftX, shiftY, size.width, size.height);
    const { uniforms } = scenery;
    uniforms.uReach.value = wide ? 4.6 : lerp(2.5, 3.4, Math.min(position, 1));
    uniforms.uAspect.value = size.width / size.height;
    uniforms.uFocus.value.set((-2 * shiftX) / size.width, (2 * shiftY) / size.height);
    uniforms.uCentre.value.copy(view.target);

    if (scenery.warm && !announced.current) {
      announced.current = true;
      onReady();
    }

    // Lower the pixel ratio if this device cannot hold a smooth rate while things move.
    const s = sample.current;
    if (!announced.current || delta > 0.25 || performance.now() - active.current > 600) return;
    if (s.dpr === 0) s.dpr = Math.min(window.devicePixelRatio, quality.maxDpr);
    s.time += delta;
    s.frames += 1;
    if (s.time < 1.2) return;
    if (s.frames / s.time < 46 && s.dpr > 0.75) {
      s.dpr = Math.max(0.75, s.dpr * 0.82);
      setDpr(s.dpr);
    }
    s.time = 0;
    s.frames = 0;
  });
  return null;
}

interface StageSceneProps {
  drive: Drive;
  quality: Quality;
  running: boolean;
  onReady: () => void;
}

export default function StageScene(props: StageSceneProps) {
  return (
    <Canvas
      aria-hidden
      dpr={[1, props.quality.maxDpr]}
      frameloop="demand"
      camera={{ fov: 30, near: 0.4, far: 60 }}
      gl={{ antialias: props.quality.antialias, powerPreference: "high-performance", toneMapping: THREE.NeutralToneMapping, preserveDrawingBuffer: false }}
    >
      <Film {...props} />
    </Canvas>
  );
}
