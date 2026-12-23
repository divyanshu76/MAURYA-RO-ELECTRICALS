"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useSearchParams } from "next/navigation";
import { Suspense, useRef } from "react";
import * as THREE from "three";
import { BOARD_POSITION, createDroplet, pipeCurve, softLathe } from "@/components/stage/geometry";
import { createCopper, createDropletMaterial } from "@/components/stage/materials";
import { ElectricalSet, FilterSet, Wire } from "@/components/stage/objects";
import { HIGH } from "@/components/stage/quality";
import { Studio } from "@/components/stage/scene";
import { useDisposable } from "@/components/stage/use-disposable";

type Name = "wiring" | "lighting" | "plumbing" | "ro";
const views: Record<Name, { target: [number, number, number]; radius: number; azimuth: number; elevation: number }> = {
  wiring: { target: [1.95, 0.95, 0.3], radius: 1.72, azimuth: -0.3, elevation: 0.12 },
  lighting: { target: [BOARD_POSITION.x - 0.75, BOARD_POSITION.y + 0.4, -2.6], radius: 2.3, azimuth: 0.2, elevation: 0.04 },
  plumbing: { target: [0, 0.1, 0], radius: 1.85, azimuth: 0.35, elevation: 0.16 },
  ro: { target: [0, 0.2, 0], radius: 1.95, azimuth: 0.3, elevation: 0.12 },
};

function PlumbingSet() {
  const v = (x: number, y: number, z = 0) => new THREE.Vector3(x, y, z);
  const r = useDisposable(() => ({
    pipe: new THREE.TubeGeometry(pipeCurve([v(-1.9, -1.5), v(-1.0, -1.5), v(-1.0, 0.9), v(0.75, 0.9)], 0.34), 260, 0.15, 36),
    fitting: softLathe([[0, 0.17], [0.19, 0.17], [0.215, 0.13], [0.215, -0.13], [0.19, -0.17], [0, -0.17]], 64),
    body: softLathe([[0, 0.34], [0.16, 0.34], [0.26, 0.2], [0.29, 0], [0.26, -0.2], [0.16, -0.34], [0, -0.34]], 64, 90, 0.5),
    stem: new THREE.CylinderGeometry(0.075, 0.09, 0.36, 40),
    lever: new THREE.CapsuleGeometry(0.075, 0.72, 10, 28),
    spout: new THREE.TubeGeometry(pipeCurve([v(0.75, 0.9), v(1.5, 0.9), v(1.5, 0.05)], 0.42), 160, 0.125, 36),
    lip: softLathe([[0, 0.09], [0.15, 0.09], [0.165, 0.05], [0.165, -0.07], [0.13, -0.09], [0.1, -0.08], [0, -0.05]], 64),
    drop: createDroplet(72),
    copper: createCopper(),
    handle: new THREE.MeshPhysicalMaterial({ color: "#5d6b6b", roughness: 0.35, clearcoat: 0.8 }),
    chrome: new THREE.MeshPhysicalMaterial({ color: "#dfe9e9", metalness: 1, roughness: 0.16 }),
    water: createDropletMaterial(false),
  }));
  return (
    <group>
      <mesh geometry={r.pipe} material={r.copper} />
      {([[-1.0, -0.85, 0], [-1.0, 0.35, 0], [-0.42, 0.9, 1]] as const).map(([x, y, turned]) => (
        <mesh key={`${x}${y}`} geometry={r.fitting} material={r.copper} position={[x, y, 0]} rotation-z={turned ? Math.PI / 2 : 0} />
      ))}
      <mesh geometry={r.body} material={r.chrome} position={[0.35, 0.9, 0]} rotation-z={Math.PI / 2} />
      <mesh geometry={r.stem} material={r.chrome} position={[0.35, 1.28, 0]} />
      <mesh geometry={r.lever} material={r.handle} position={[0.62, 1.52, 0]} rotation-z={Math.PI / 2 - 0.12} />
      <mesh geometry={r.spout} material={r.chrome} />
      <mesh geometry={r.lip} material={r.chrome} position={[1.5, 0.05, 0]} />
      <mesh geometry={r.drop} material={r.water} position={[1.5, -0.62, 0]} scale={0.52} />
    </group>
  );
}

function Lab() {
  const name = (useSearchParams().get("still") ?? "wiring") as Name;
  const progress = useRef(1);
  return (
    <div className="fixed inset-0 z-[100]">
      <Canvas dpr={1} camera={{ fov: 26 }} gl={{ alpha: true, antialias: true, preserveDrawingBuffer: true, toneMapping: THREE.NeutralToneMapping }}>
        <Studio />
        <LabCamera name={name} />
        {name === "wiring" && <Wire quality={HIGH} progress={progress} />}
        {name === "lighting" && <ElectricalSet quality={HIGH} progress={progress} still />}
        {name === "plumbing" && <PlumbingSet />}
        {name === "ro" && <FilterSet quality={HIGH} progress={progress} still />}
      </Canvas>
    </div>
  );
}

function LabCamera({ name }: { name: Name }) {
  useFrame(({ camera }) => {
    const { target, radius, azimuth, elevation } = views[name];
    const distance = radius / Math.tan(THREE.MathUtils.degToRad(13));
    camera.position.set(
      target[0] + Math.sin(azimuth) * Math.cos(elevation) * distance,
      target[1] + Math.sin(elevation) * distance,
      target[2] + Math.cos(azimuth) * Math.cos(elevation) * distance,
    );
    camera.lookAt(...target);
  });
  return null;
}

export default function RenderLab() {
  return <Suspense><Lab /></Suspense>;
}
