import * as THREE from "three";
import type { Quality } from "./quality";

const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

export const BOARD_POSITION = v(9.1, 4.0, -3);
export const DROPLET_HOME = v(2.4, -0.85, 0.7);
export const WATER_LEVEL = -2.05;

/** One run of cable: out of the switchboard, stripped to bare copper, around the loop, into the connector. */
export const wirePath = new THREE.CatmullRomCurve3(
  [
    v(9.1, 3.2, -2.93), v(8.9, 2.45, -2.8), v(8.0, 2.15, -2.5), v(6.7, 2.55, -2.1), v(5.3, 2.35, -1.6),
    v(4.0, 1.45, -1.05), v(2.9, 0.62, -0.55), v(1.85, 0.32, -0.12), v(0.98, 0.72, 0.18), v(0.72, 1.5, 0.36),
    v(1.12, 2.18, 0.44), v(1.86, 2.36, 0.42), v(2.4, 1.92, 0.36), v(2.55, 1.32, 0.33), v(2.58, 0.86, 0.32),
  ],
  false,
  "centripetal",
);
wirePath.arcLengthDivisions = 1600;

const FRAMES = 500;
const frames = wirePath.computeFrenetFrames(FRAMES, false);
const normal = new THREE.Vector3();
const binormal = new THREE.Vector3();

/** Where the insulation has been stripped back to: the point on the path nearest x = 4.2. */
const SHEATH_END = (() => {
  for (let i = 0; i <= 400; i++) if (wirePath.getPointAt(i / 400).x < 4.2) return i / 400;
  return 0.5;
})();

export const connectorPosition = wirePath.getPointAt(1);
export const connectorQuaternion = new THREE.Quaternion().setFromUnitVectors(v(0, -1, 0), wirePath.getTangentAt(1).normalize());

class StrandCurve extends THREE.Curve<THREE.Vector3> {
  constructor(private readonly offset: number, private readonly phase: number, private readonly turns: number) {
    super();
  }
  override getPoint(t: number, target = new THREE.Vector3()): THREE.Vector3 {
    const u = SHEATH_END - 0.015 + t * (1 - SHEATH_END + 0.015);
    const index = Math.min(Math.floor(u * FRAMES), FRAMES - 1);
    const mix = u * FRAMES - index;
    normal.lerpVectors(frames.normals[index]!, frames.normals[index + 1]!, mix).normalize();
    binormal.lerpVectors(frames.binormals[index]!, frames.binormals[index + 1]!, mix).normalize();
    const angle = this.phase + t * this.turns * Math.PI * 2;
    wirePath.getPointAt(u, target);
    target.addScaledVector(normal, Math.cos(angle) * this.offset);
    return target.addScaledVector(binormal, Math.sin(angle) * this.offset);
  }
}

/** Outer strands are sized to touch each other around a solid core, as in real stranded conductor. */
export function createStrands({ strands, strandSegments, strandSides }: Quality): THREE.BufferGeometry[] {
  const bundle = 0.128;
  const radius = bundle * Math.sin(Math.PI / strands) * 1.07;
  const core = new THREE.TubeGeometry(new StrandCurve(0, 0, 0), strandSegments / 2, bundle * 0.92, strandSides);
  return [
    core,
    ...Array.from({ length: strands }, (_, i) =>
      new THREE.TubeGeometry(new StrandCurve(bundle, (i / strands) * Math.PI * 2, 7.5), strandSegments, radius, strandSides),
    ),
  ];
}

export function createSheath({ lathe: sides }: Quality): THREE.BufferGeometry {
  const points = Array.from({ length: 60 }, (_, i) => wirePath.getPointAt((i / 59) * SHEATH_END));
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 120, 0.2, Math.round(sides / 3));
}

type Profile = [number, number][];

/** Profiles are written top to bottom, then reversed so the faces point outward. */
const lathe = (profile: Profile, segments: number) =>
  new THREE.LatheGeometry(profile.map(([x, y]) => new THREE.Vector2(x, y)).reverse(), segments);

/** Rounds a profile's corners with a Catmull-Rom pass, for soft machined edges. */
export function softLathe(profile: Profile, segments: number, detail = 48, tension = 0.12) {
  const curve = new THREE.CatmullRomCurve3(profile.map(([x, y]) => v(x, y, 0)), false, "catmullrom", tension);
  return lathe(curve.getPoints(detail).map((p) => [Math.max(p.x, 0), p.y] as [number, number]), segments);
}

export function createDroplet(segments: number): THREE.BufferGeometry {
  const points: THREE.Vector2[] = [];
  const steps = Math.round(segments * 0.9);
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * Math.PI;
    const taper = Math.pow(Math.cos(t / 2), 0.62);
    points.push(new THREE.Vector2(Math.max(0.47 * Math.sin(t) * taper, 0), -0.47 * Math.cos(t) + 0.1 * Math.pow(t / Math.PI, 3)));
  }
  return new THREE.LatheGeometry(points, segments);
}

/** Straight pipe runs joined by swept bends. */
export function pipeCurve(points: THREE.Vector3[], bend: number): THREE.CurvePath<THREE.Vector3> {
  const path = new THREE.CurvePath<THREE.Vector3>();
  let from = points[0]!;
  for (let i = 1; i < points.length - 1; i++) {
    const corner = points[i]!;
    const enter = corner.clone().add(points[i - 1]!.clone().sub(corner).setLength(bend));
    const leave = corner.clone().add(points[i + 1]!.clone().sub(corner).setLength(bend));
    path.add(new THREE.LineCurve3(from, enter));
    path.add(new THREE.QuadraticBezierCurve3(enter, corner, leave));
    from = leave;
  }
  path.add(new THREE.LineCurve3(from, points[points.length - 1]!));
  return path;
}

/** Studio light from large, soft panels in a mid-grey room, so metal never reflects black. */
export function createStudioEnvironment(renderer: THREE.WebGLRenderer): THREE.WebGLRenderTarget {
  const room = new THREE.Scene();
  const box = new THREE.BoxGeometry(1, 1, 1);
  const shell = new THREE.MeshBasicMaterial({ color: "#59686a", side: THREE.BackSide });
  const walls = new THREE.Mesh(box, shell);
  walls.scale.setScalar(24);
  room.add(walls);
  const materials: THREE.Material[] = [shell];
  const panel = (color: string, power: number, position: [number, number, number], scale: [number, number]) => {
    const material = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power) });
    materials.push(material);
    const mesh = new THREE.Mesh(box, material);
    mesh.position.set(...position);
    mesh.scale.set(scale[0], scale[1], 0.1);
    mesh.lookAt(0, 0, 0);
    room.add(mesh);
  };
  panel("#fff6ee", 5.5, [0, 9, 3], [9, 5]);
  panel("#f1f7f7", 4.5, [-9, 3, 4], [3, 9]);
  panel("#ffe4dc", 3.4, [9, 2, 4], [2.4, 8]);
  panel("#bdd7d8", 2.4, [2, 2, -10], [14, 3]);
  panel("#f1f7f7", 0.9, [0, -9, 2], [12, 8]);
  const generator = new THREE.PMREMGenerator(renderer);
  const target = generator.fromScene(room, 0.03);
  generator.dispose();
  box.dispose();
  materials.forEach((material) => material.dispose());
  return target;
}
