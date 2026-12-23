"use client";

import { useFrame } from "@react-three/fiber";
import { useLayoutEffect, useRef, type RefObject } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import {
  BOARD_POSITION, connectorPosition, connectorQuaternion, createDroplet, createSheath, createStrands,
  DROPLET_HOME, pipeCurve, softLathe, WATER_LEVEL,
} from "./geometry";
import { createCopper, createDropletMaterial, createFlowMaterial, createWaterMaterial, type StageUniforms } from "./materials";
import type { Quality } from "./quality";
import { useDisposable } from "./use-disposable";

export type Progress = RefObject<number>;
const { smoothstep, lerp } = THREE.MathUtils;
/** The electrical set leaves upward as the water chapters begin, so nothing hangs over them. */
const lift = (progress: number) => 5.5 * smoothstep(progress, 2.15, 2.95);
const RIBS = 44;
const LAMP_POSITION = BOARD_POSITION.clone().add(new THREE.Vector3(-2.35, 0.25, 0.75));

export function Wire({ quality, progress }: { quality: Quality; progress: Progress }) {
  const root = useRef<THREE.Group>(null);
  const connector = useRef<THREE.Group>(null);
  const ribs = useRef<THREE.InstancedMesh>(null);
  const r = useDisposable(() => ({
    strands: createStrands(quality),
    sheath: createSheath(quality),
    collar: softLathe([[0, 0.24], [0.15, 0.24], [0.175, 0.2], [0.185, 0.06], [0.25, 0], [0.262, -0.05], [0.262, -0.2], [0, -0.2]], quality.lathe),
    body: softLathe([[0.24, -0.17], [0.33, -0.18], [0.375, -0.23], [0.375, -0.4], [0.35, -0.43], [0.35, -0.49], [0.375, -0.52], [0.37, -0.74], [0.33, -0.8], [0, -0.81]], quality.lathe, 90),
    band: softLathe([[0.34, -0.425], [0.375, -0.44], [0.375, -0.48], [0.34, -0.495]], quality.lathe),
    rib: new THREE.CapsuleGeometry(0.011, 0.12, 2, 6),
    pin: new THREE.CapsuleGeometry(0.043, 0.24, 6, 18),
    copper: createCopper(),
    insulation: new THREE.MeshPhysicalMaterial({ color: "#c9d9d9", roughness: 0.5, clearcoat: 0.3, clearcoatRoughness: 0.45 }),
    ceramic: new THREE.MeshPhysicalMaterial({ color: "#f3f2ef", roughness: 0.32, clearcoat: 0.7, clearcoatRoughness: 0.2 }),
  }));

  useLayoutEffect(() => {
    const mesh = ribs.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < RIBS; i++) {
      const angle = (i / RIBS) * Math.PI * 2;
      dummy.position.set(Math.cos(angle) * 0.262, -0.115, Math.sin(angle) * 0.262);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, []);

  useFrame(() => {
    if (root.current) {
      root.current.position.y = lift(progress.current);
      root.current.visible = progress.current < 2.98;
    }
    // The connector turns on its own axis as it becomes the subject.
    if (connector.current) connector.current.rotation.y = progress.current * 1.5;
  });

  return (
    <group ref={root}>
      {r.strands.map((geometry) => <mesh key={geometry.uuid} geometry={geometry} material={r.copper} />)}
      <mesh geometry={r.sheath} material={r.insulation} />
      <group position={connectorPosition} quaternion={connectorQuaternion}>
        <group ref={connector}>
          <mesh geometry={r.collar} material={r.copper} />
          <instancedMesh ref={ribs} args={[r.rib, r.copper, RIBS]} />
          <mesh geometry={r.body} material={r.ceramic} />
          <mesh geometry={r.band} material={r.copper} />
          {[0, 1, 2].map((i) => {
            const angle = (i / 3) * Math.PI * 2 + 0.6;
            return <mesh key={i} geometry={r.pin} material={r.copper} position={[Math.cos(angle) * 0.18, -0.9, Math.sin(angle) * 0.18]} />;
          })}
        </group>
      </group>
    </group>
  );
}

/** Switchboard with rocker switches, a socket and MCBs, beside a lamp that lights as the first switch turns on. */
export function ElectricalSet({ quality, progress, still = false }: { quality: Quality; progress: Progress; still?: boolean }) {
  const root = useRef<THREE.Group>(null);
  const switches = useRef<(THREE.Mesh | null)[]>([]);
  const light = useRef<THREE.PointLight>(null);
  const r = useDisposable(() => {
    const filament = new THREE.CatmullRomCurve3(
      Array.from({ length: 60 }, (_, i) => {
        const t = i / 59;
        return new THREE.Vector3((t - 0.5) * 0.42, 0.05 * Math.sin(t * Math.PI * 18) + 0.1 * Math.sin(t * Math.PI), 0.05 * Math.cos(t * Math.PI * 18));
      }),
    );
    return {
      plate: new RoundedBoxGeometry(2.7, 1.5, 0.16, 5, 0.075),
      inner: new RoundedBoxGeometry(2.42, 1.22, 0.06, 4, 0.03),
      rocker: new RoundedBoxGeometry(0.42, 0.78, 0.13, 4, 0.05),
      socket: new RoundedBoxGeometry(0.78, 0.78, 0.07, 4, 0.034),
      hole: new THREE.CylinderGeometry(0.055, 0.055, 0.02, 20),
      cap: softLathe([[0, 0.62], [0.05, 0.62], [0.06, 0.42], [0.2, 0.36], [0.23, 0.3], [0.23, 0], [0.19, -0.04], [0, -0.04]], quality.lathe),
      globe: softLathe([[0.19, 0], [0.205, -0.14], [0.31, -0.36], [0.48, -0.58], [0.56, -0.84], [0.5, -1.1], [0.32, -1.28], [0.12, -1.36], [0, -1.37]], quality.lathe, 60, 0.5),
      cord: new THREE.TubeGeometry(new THREE.LineCurve3(new THREE.Vector3(0, 0.6, 0), new THREE.Vector3(0, 5, 0)), 1, 0.03, 10),
      filament: new THREE.TubeGeometry(filament, 220, 0.009, 6),
      copper: createCopper(),
      ceramic: new THREE.MeshPhysicalMaterial({ color: "#f1f3f2", roughness: 0.38, clearcoat: 0.5, clearcoatRoughness: 0.25 }),
      shade: new THREE.MeshPhysicalMaterial({ color: "#dde5e5", roughness: 0.42, clearcoat: 0.4 }),
      dark: new THREE.MeshStandardMaterial({ color: "#333f40", roughness: 0.6 }),
      glass: new THREE.MeshPhysicalMaterial({ color: "#fff3ea", transparent: true, opacity: 0.2, roughness: 0.04, envMapIntensity: 1.3, depthWrite: false }),
      glow: new THREE.MeshBasicMaterial({ color: "#5a463c", toneMapped: false }),
      halo: new THREE.SpriteMaterial({ map: haloTexture(), color: "#ffd9bd", transparent: true, opacity: 0, depthWrite: false, toneMapped: false }),
    };
  });
  const lit = useRef({ off: new THREE.Color("#6b5044"), on: new THREE.Color("#ffe7cf").multiplyScalar(1.6), glow: r.glow, halo: r.halo, glass: r.glass });

  useFrame(() => {
    const p = progress.current;
    const visible = still || (p > 0.35 && p < 3);
    if (root.current) root.current.visible = visible;
    const on = still ? 1 : smoothstep(p, 1.45, 1.85);
    if (light.current) light.current.intensity = visible ? on * 9 : 0;
    if (!visible) return;
    if (root.current) root.current.position.y = BOARD_POSITION.y + (still ? 0 : lift(p));
    switches.current.forEach((mesh, i) => {
      if (mesh) mesh.rotation.x = lerp(0.13, -0.13, still ? Number(i === 0) : smoothstep(p, 1.38 + i * 0.16, 1.5 + i * 0.16));
    });
    lit.current.glow.color.lerpColors(lit.current.off, lit.current.on, on);
    lit.current.halo.opacity = still ? 0 : on * 0.62;
    lit.current.glass.opacity = 0.2 + on * 0.16;
  });

  return (
    <>
    {/* Outside the group: adding or removing a light would recompile every material mid-scroll. */}
    <pointLight ref={light} position={LAMP_POSITION} color="#ffcfa8" intensity={0} distance={7} decay={1.6} />
    <group ref={root} position={BOARD_POSITION}>
      <group rotation-y={-0.12}>
        <mesh geometry={r.plate} material={r.ceramic} />
        <mesh geometry={r.inner} material={r.shade} position-z={0.07} />
        {[-0.92, -0.44, 0.04].map((x, i) => (
          <mesh key={x} ref={(mesh) => { switches.current[i] = mesh; }} geometry={r.rocker} material={r.ceramic} position={[x, 0, 0.12]} />
        ))}
        <group position={[0.76, 0, 0.12]}>
          <mesh geometry={r.socket} material={r.ceramic} />
          {([[0, 0.18], [-0.16, -0.12], [0.16, -0.12]] as const).map(([x, y]) => (
            <mesh key={`${x}${y}`} geometry={r.hole} material={r.dark} position={[x, y, 0.036]} rotation-x={Math.PI / 2} scale={y > 0 ? 1.25 : 1} />
          ))}
        </group>
      </group>
      <group position={[-2.35, 0.95, 0.75]}>
        <mesh geometry={r.cord} material={r.dark} />
        <mesh geometry={r.cap} material={r.copper} />
        <mesh geometry={r.filament} material={r.glow} position-y={-0.72} />
        <mesh geometry={r.globe} material={r.glass} renderOrder={2} />
        <sprite material={r.halo} position-y={-0.72} scale={3.6} renderOrder={3} />
      </group>
    </group>
    </>
  );
}

function haloTexture(): THREE.Texture {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const context = canvas.getContext("2d")!;
  const gradient = context.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gradient.addColorStop(0, "rgba(255,255,255,0.75)");
  gradient.addColorStop(0.25, "rgba(255,255,255,0.28)");
  gradient.addColorStop(1, "rgba(255,255,255,0)");
  context.fillStyle = gradient;
  context.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(canvas);
}

export function Droplet({ quality, progress }: { quality: Quality; progress: Progress }) {
  const drop = useRef<THREE.Mesh>(null);
  const r = useDisposable(() => ({ shape: createDroplet(quality.lathe), water: createDropletMaterial(quality.refraction) }));
  useFrame(({ clock }) => {
    const mesh = drop.current;
    if (!mesh) return;
    const p = progress.current;
    const fall = Math.pow(smoothstep(p, 3.02, 3.42), 1.6);
    mesh.visible = fall < 0.99;
    mesh.position.y = lerp(DROPLET_HOME.y + Math.sin(clock.elapsedTime * 0.9) * 0.035, WATER_LEVEL - 0.75, fall);
    // Surface tension pulls a falling drop towards a sphere.
    const pull = 1 - 0.1 * smoothstep(fall, 0, 0.4) + Math.sin(clock.elapsedTime * 1.7) * 0.01;
    mesh.scale.set(1 / Math.sqrt(pull), pull, 1 / Math.sqrt(pull));
  });
  return <mesh ref={drop} geometry={r.shape} material={r.water} position={DROPLET_HOME} />;
}

export function WaterSurface({ quality, uniforms, progress }: { quality: Quality; uniforms: StageUniforms; progress: Progress }) {
  const r = useDisposable(() => ({
    disc: new THREE.RingGeometry(0.001, 6, quality.tier === "high" ? 112 : 64, quality.waterRings),
    water: createWaterMaterial(uniforms),
  }));
  const shared = useRef(uniforms);
  useFrame(({ clock }) => {
    const p = progress.current;
    shared.current.uTime.value = clock.elapsedTime;
    // The impact: rings gain height and reach further as the drop lands, then calm.
    shared.current.uAmp.value = 0.46 + 0.75 * smoothstep(p, 3.2, 3.45) * (1 - 0.72 * smoothstep(p, 3.55, 4));
    shared.current.uSpread.value = smoothstep(p, 3.15, 3.7);
  });
  return <mesh geometry={r.disc} material={r.water} rotation-x={-Math.PI / 2} position={[DROPLET_HOME.x, WATER_LEVEL, DROPLET_HOME.z]} />;
}

/** Three clear filter housings with moving water between them. They rise out of the pool after the drop lands. */
export function FilterSet({ quality, progress, still = false }: { quality: Quality; progress: Progress; still?: boolean }) {
  const root = useRef<THREE.Group>(null);
  const r = useDisposable(() => {
    const p = (x: number, y: number) => new THREE.Vector3(x, y, 0);
    const pipes = [
      pipeCurve([p(-2.6, 1.12), p(-1.42, 1.12)], 0.2),
      pipeCurve([p(-0.74, 1.12), p(-0.34, 1.12)], 0.1),
      pipeCurve([p(0.34, 1.12), p(0.74, 1.12)], 0.1),
      pipeCurve([p(1.42, 1.12), p(2.1, 1.12), p(2.1, -1.6)], 0.28),
    ];
    return {
      cap: softLathe([[0, 1.42], [0.3, 1.42], [0.38, 1.36], [0.4, 1.24], [0.4, 0.94], [0.37, 0.88], [0, 0.88]], quality.lathe),
      ring: softLathe([[0.38, 0.96], [0.415, 0.95], [0.415, 0.89], [0.38, 0.88]], quality.lathe),
      housing: softLathe([[0.345, 0.9], [0.345, -0.82], [0.31, -0.96], [0.2, -1.04], [0, -1.06]], quality.lathe),
      fluid: softLathe([[0, 0.72], [0.315, 0.72], [0.315, -0.8], [0.28, -0.93], [0, -0.99]], quality.lathe),
      cartridge: pleated(quality.tier === "high" ? 26 : 16),
      end: new THREE.CylinderGeometry(0.215, 0.215, 0.07, quality.lathe),
      tubes: pipes.map((curve) => new THREE.TubeGeometry(curve, 60, 0.105, 18)),
      flows: pipes.map((curve) => new THREE.TubeGeometry(curve, 60, 0.07, 12)),
      plastic: new THREE.MeshPhysicalMaterial({ color: "#f1f7f7", roughness: 0.36, clearcoat: 0.6, clearcoatRoughness: 0.2 }),
      copper: createCopper(),
      clear: new THREE.MeshPhysicalMaterial({ color: "#d9eef0", transparent: true, opacity: 0.24, roughness: 0.03, envMapIntensity: 1.5, depthWrite: false, clearcoat: 1 }),
      water: new THREE.MeshPhysicalMaterial({ color: "#7fc0c9", transparent: true, opacity: 0.3, roughness: 0.05, depthWrite: false }),
      sediment: new THREE.MeshStandardMaterial({ color: "#f1ecea", roughness: 0.85 }),
      carbon: new THREE.MeshStandardMaterial({ color: "#46545a", roughness: 0.75 }),
      membrane: new THREE.MeshPhysicalMaterial({ color: "#9cc6cc", roughness: 0.4, clearcoat: 0.6 }),
    };
  });
  const flow = useRef({ value: 0 });
  const f = useDisposable(() => {
    const uniform = { value: 0 };
    flow.current = uniform;
    return { moving: createFlowMaterial(uniform) };
  });

  useFrame(({ clock }) => {
    const p = progress.current;
    const visible = still || p > 3.2;
    if (!root.current) return;
    root.current.visible = visible;
    if (!visible) return;
    flow.current.value = clock.elapsedTime * 0.7 + p * 5;
    root.current.position.y = still ? 0 : lerp(-4.9, -0.95, smoothstep(p, 3.3, 3.95));
  });

  const cores = [r.sediment, r.carbon, r.membrane];
  return (
    <group ref={root} position={still ? [0, 0, 0] : [DROPLET_HOME.x, -4.9, -0.5]}>
      {cores.map((core, i) => (
        <group key={core.uuid} position-x={(i - 1) * 1.08}>
          <mesh geometry={r.cap} material={r.plastic} />
          <mesh geometry={r.ring} material={r.copper} />
          <mesh geometry={r.cartridge} material={core} />
          <mesh geometry={r.end} material={r.plastic} position-y={0.62} />
          <mesh geometry={r.end} material={r.plastic} position-y={-0.76} />
          <mesh geometry={r.fluid} material={r.water} renderOrder={1} />
          <mesh geometry={r.housing} material={r.clear} renderOrder={2} />
        </group>
      ))}
      {r.flows.map((geometry) => <mesh key={geometry.uuid} geometry={geometry} material={f.moving} />)}
      {r.tubes.map((geometry) => <mesh key={geometry.uuid} geometry={geometry} material={r.clear} renderOrder={2} />)}
    </group>
  );
}

function pleated(folds: number): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  const steps = folds * 6;
  for (let i = 0; i <= steps; i++) {
    const angle = (i / steps) * Math.PI * 2;
    const radius = 0.187 + 0.017 * Math.cos(angle * folds);
    if (i === 0) shape.moveTo(radius, 0);
    else shape.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
  }
  const geometry = new THREE.ExtrudeGeometry(shape, { depth: 1.36, bevelEnabled: false });
  geometry.rotateX(Math.PI / 2);
  geometry.translate(0, 0.61, 0);
  return geometry;
}
