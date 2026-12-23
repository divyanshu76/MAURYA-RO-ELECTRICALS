"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import { BOARD_POSITION, connectorPosition, createStudioEnvironment, DROPLET_HOME, WATER_LEVEL } from "./geometry";
import { createBackdropMaterial, createStageUniforms, type StageUniforms } from "./materials";
import { Droplet, ElectricalSet, FilterSet, WaterSurface, Wire } from "./objects";
import type { Quality } from "./quality";
import { useDisposable } from "./use-disposable";

interface Shot {
  target: THREE.Vector3;
  radius: number;
  azimuth: number;
  elevation: number;
}
const shot = (x: number, y: number, z: number, radius: number, azimuth: number, elevation: number): Shot => ({
  target: new THREE.Vector3(x, y, z), radius, azimuth, elevation,
});

/** One camera position per beat: composition, connector, switchboard and lamp, droplet, filters. */
const shots: Shot[] = [
  shot(2.3, 0.05, 0.2, 2.45, 0.02, 0.07),
  shot(connectorPosition.x - 0.35, connectorPosition.y + 0.15, 0.3, 1.45, -0.42, 0.16),
  shot(BOARD_POSITION.x - 0.78, BOARD_POSITION.y + 0.3, -2.7, 2.4, 0.22, 0.04),
  shot(DROPLET_HOME.x, WATER_LEVEL + 0.95, 0.6, 1.4, -0.12, 0.2),
  shot(DROPLET_HOME.x - 0.1, WATER_LEVEL + 0.95, -0.3, 1.95, 0.24, 0.13),
];

export function Studio() {
  const get = useThree((state) => state.get);
  useLayoutEffect(() => {
    const { gl, scene } = get();
    // Reading shader logs forces each compile to finish on the main thread, so only do it in development.
    gl.debug.checkShaderErrors = process.env.NODE_ENV !== "production";
    const target = createStudioEnvironment(gl);
    scene.environment = target.texture;
    gl.transmissionResolutionScale = 0.6;
    return () => {
      scene.environment = null;
      target.dispose();
    };
  }, [get]);
  return (
    <>
      <directionalLight position={[-4, 7, 6]} intensity={1.1} color="#fff4ea" />
      <directionalLight position={[6, 2, 3]} intensity={0.45} color="#d5e5e5" />
    </>
  );
}

interface RigProps {
  stage: RefObject<HTMLElement | null>;
  onProgress: (value: number) => void;
  uniforms: StageUniforms;
}

/** Reads scroll position each frame and turns it into camera movement, so 3D and page never drift apart. */
function Rig({ stage, onProgress, uniforms }: RigProps) {
  const size = useThree((state) => state.size);
  const beats = useRef<number[]>([]);
  const intro = useRef(1);
  const eased = useRef<number | null>(null);
  const shared = useRef(uniforms);
  const scratch = useMemo(() => ({ target: new THREE.Vector3(), offset: new THREE.Vector3() }), []);

  useLayoutEffect(() => {
    const element = stage.current;
    if (!element) return;
    const measure = () => {
      const top = window.scrollY;
      beats.current = [...element.querySelectorAll<HTMLElement>("[data-beat]")].map((beat) => beat.getBoundingClientRect().top + top);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [stage]);

  useFrame(({ camera }, delta) => {
    const tops = beats.current;
    if (tops.length < 2) return;
    const y = window.scrollY;
    let goal = 0;
    for (let i = 0; i < tops.length - 1; i++) {
      goal += THREE.MathUtils.clamp((y - tops[i]!) / (tops[i + 1]! - tops[i]!), 0, 1);
    }
    const step = Math.min(delta, 0.05);
    const p = eased.current === null ? goal : THREE.MathUtils.damp(eased.current, goal, 5.5, step);
    eased.current = p;
    onProgress(p);
    intro.current = THREE.MathUtils.damp(intro.current, 0, 1.7, step);

    // The light chapters begin exactly where their section sits on screen.
    shared.current.uEdge.value = 1 - (2 * (tops[3]! - y)) / size.height;

    const index = Math.min(Math.floor(p), shots.length - 2);
    const mix = THREE.MathUtils.smootherstep(p - index, 0, 1);
    const a = shots[index]!;
    const b = shots[index + 1]!;
    const lerp = THREE.MathUtils.lerp;
    const radius = lerp(a.radius, b.radius, mix);
    const azimuth = lerp(a.azimuth, b.azimuth, mix) + intro.current * 0.35;
    const elevation = lerp(a.elevation, b.elevation, mix) + intro.current * 0.1;
    scratch.target.lerpVectors(a.target, b.target, mix);

    // Fit the subject into the space the copy leaves free: right half on wide screens, upper half on tall ones.
    const perspective = camera as THREE.PerspectiveCamera;
    const wide = size.width >= 1024;
    const room = wide ? Math.min(size.height * 0.88, size.width * 0.54) : Math.min(size.height * 0.45, size.width * 1.02);
    const distance = (radius * size.height) / (room * Math.tan(THREE.MathUtils.degToRad(perspective.fov / 2))) + intro.current * 1.2;
    scratch.offset.set(Math.sin(azimuth) * Math.cos(elevation), Math.sin(elevation), Math.cos(azimuth) * Math.cos(elevation));
    camera.position.copy(scratch.target).addScaledVector(scratch.offset, distance);
    camera.lookAt(scratch.target);
    const shiftX = wide ? -size.width * 0.235 : 0;
    const shiftY = wide ? -size.height * 0.03 : size.height * 0.185;
    perspective.setViewOffset(size.width, size.height, shiftX, shiftY, size.width, size.height);
    shared.current.uReach.value = wide ? 4.6 : lerp(2.5, 4.6, THREE.MathUtils.smoothstep(p, 2, 3));
    shared.current.uAspect.value = size.width / size.height;
    shared.current.uFocus.value.set((-2 * shiftX) / size.width, (2 * shiftY) / size.height);
  });
  return null;
}

/** Drops the pixel ratio if a device cannot hold a smooth frame rate. */
function Governor({ maxDpr }: { maxDpr: number }) {
  const setDpr = useThree((state) => state.setDpr);
  const sample = useRef({ time: 0, frames: 0, dpr: 0 });
  useFrame((_, delta) => {
    const s = sample.current;
    if (delta > 0.25) return; // returning from a hidden tab
    if (s.dpr === 0) s.dpr = Math.min(window.devicePixelRatio, maxDpr);
    s.time += delta;
    s.frames += 1;
    if (s.time < 1.5) return;
    if (s.frames / s.time < 45 && s.dpr > 0.8) {
      s.dpr = Math.max(0.8, s.dpr * 0.8);
      setDpr(s.dpr);
    }
    s.time = 0;
    s.frames = 0;
  });
  return null;
}

function Backdrop({ uniforms }: { uniforms: StageUniforms }) {
  const r = useDisposable(() => ({ plane: new THREE.PlaneGeometry(2, 2), material: createBackdropMaterial(uniforms) }));
  return <mesh geometry={r.plane} material={r.material} frustumCulled={false} renderOrder={-10} />;
}

/**
 * Compiles every material in the background, including objects that appear later, before anything
 * is drawn. Drawing first would make the browser compile them all at once and freeze the page.
 */
function Warmup({ onCompiled, onReady }: { onCompiled: () => void; onReady: () => void }) {
  const get = useThree((state) => state.get);
  const frames = useRef(0);
  useEffect(() => {
    let active = true;
    const { gl, scene, camera } = get();
    const proceed = () => {
      if (active) onCompiled();
    };
    // If a driver never reports back, draw anyway: slower to appear, but never stuck.
    const fallback = window.setTimeout(proceed, 3000);
    gl.compileAsync(scene, camera).then(proceed, proceed);
    return () => {
      active = false;
      window.clearTimeout(fallback);
    };
  }, [get, onCompiled]);
  useFrame(() => {
    frames.current += 1;
    if (frames.current === 3) onReady();
  });
  return null;
}

interface StageSceneProps {
  stage: RefObject<HTMLElement | null>;
  quality: Quality;
  running: boolean;
  onReady: () => void;
}

/** Objects are built one after another, so the page can respond between them. */
const STEPS = 5;

export default function StageScene({ stage, quality, running, onReady }: StageSceneProps) {
  const progress = useRef(0);
  const [compiled, setCompiled] = useState(false);
  const handleCompiled = useCallback(() => setCompiled(true), []);
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (step >= STEPS) return;
    const timer = window.setTimeout(() => setStep(step + 1), 40);
    return () => window.clearTimeout(timer);
  }, [step]);
  const advance = useCallback((value: number) => {
    progress.current = value;
  }, []);
  const uniforms = useMemo(() => createStageUniforms(), []);
  return (
    <Canvas
      aria-hidden
      dpr={[1, quality.maxDpr]}
      frameloop={running && compiled ? "always" : "never"}
      camera={{ fov: 30, near: 0.4, far: 60 }}
      gl={{ antialias: true, powerPreference: "high-performance", toneMapping: THREE.NeutralToneMapping }}
    >
      <Studio />
      <Rig stage={stage} onProgress={advance} uniforms={uniforms} />
      <Governor maxDpr={quality.maxDpr} />
      <Backdrop uniforms={uniforms} />
      {step > 0 && <Wire quality={quality} progress={progress} />}
      {step > 1 && <ElectricalSet quality={quality} progress={progress} />}
      {step > 2 && <Droplet quality={quality} progress={progress} />}
      {step > 2 && <WaterSurface quality={quality} uniforms={uniforms} progress={progress} />}
      {step > 3 && <FilterSet quality={quality} progress={progress} />}
      {step >= STEPS && <Warmup onCompiled={handleCompiled} onReady={onReady} />}
    </Canvas>
  );
}
