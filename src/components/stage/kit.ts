import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import type { MaterialName, Materials } from "./materials";
import type { Quality } from "./quality";

export type Vec = readonly [number, number, number];
export type Profile = readonly (readonly [number, number])[];
export const vec = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
export const toVec = ([x, y, z]: Vec) => new THREE.Vector3(x, y, z);

/** 0 to 1 as `value` crosses the window from `a` to `b`, eased at both ends. */
export const span = (value: number, a: number, b: number) => THREE.MathUtils.smootherstep(value, a, b);

/** One environment of the film. `update` receives the chapter's own progress, 0 to 1. */
export interface SetPiece {
  group: THREE.Group;
  /** Film positions between which the set is drawn. */
  range: readonly [number, number];
  update(chapter: number, time: number, film: number): void;
}

/** Clear parts neither cast shadows nor hide what is behind them. */
const CLEAR = new Set<MaterialName>(["glass", "clear", "tank", "water", "shade"]);

/**
 * Collects parts and merges them by material, so a set with hundreds of parts
 * draws in a handful of calls. Only parts that move on their own get their own kit.
 */
export class Kit {
  private readonly parts = new Map<MaterialName, THREE.BufferGeometry[]>();
  private readonly matrix = new THREE.Matrix4();
  private readonly rotation = new THREE.Quaternion();
  constructor(private readonly materials: Materials) {}

  add(material: MaterialName, geometry: THREE.BufferGeometry, at: Vec = [0, 0, 0], turn: Vec = [0, 0, 0], scale: Vec = [1, 1, 1]): this {
    if (!geometry.index) {
      geometry.setIndex(Array.from({ length: geometry.getAttribute("position").count }, (_, i) => i));
    }
    geometry.clearGroups();
    this.rotation.setFromEuler(new THREE.Euler(...turn));
    geometry.applyMatrix4(this.matrix.compose(toVec(at), this.rotation, toVec(scale)));
    const list = this.parts.get(material);
    if (list) list.push(geometry);
    else this.parts.set(material, [geometry]);
    return this;
  }

  /** Soft contact shading on the wall behind a part: cheap ambient occlusion. */
  contact(x: number, y: number, width: number, height: number, z = 0.006): this {
    return this.add("shade", new THREE.PlaneGeometry(width, height), [x, y, z]);
  }

  build(): THREE.Group {
    const group = new THREE.Group();
    this.parts.forEach((geometries, name) => {
      const merged = mergeGeometries(geometries);
      geometries.forEach((geometry) => geometry.dispose());
      group.add(part(merged, this.materials[name], !CLEAR.has(name)));
    });
    return group;
  }
}

export function part(geometry: THREE.BufferGeometry, material: THREE.Material, solid = true): THREE.Mesh {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = solid;
  mesh.receiveShadow = solid;
  if (!solid) mesh.renderOrder = 2;
  return mesh;
}

export const box = (w: number, h: number, d: number, radius = 0.03, segments = 3) =>
  new RoundedBoxGeometry(w, h, d, segments, Math.min(radius, Math.min(w, h, d) / 2.01));

/**
 * A lathe-turned part. Corners get a small machined radius and the faces between them stay flat,
 * which is what makes the highlights read as a manufactured object.
 */
export function turned(profile: Profile, sides: number, radius = 0.014): THREE.BufferGeometry {
  const points = profile.map(([x, y]) => new THREE.Vector2(x, y));
  const out: THREE.Vector2[] = [points[0]!];
  for (let i = 1; i < points.length - 1; i++) {
    const corner = points[i]!;
    const back = points[i - 1]!.clone().sub(corner);
    const ahead = points[i + 1]!.clone().sub(corner);
    const r = Math.min(radius, back.length() * 0.3, ahead.length() * 0.3);
    back.normalize();
    ahead.normalize();
    const enter = corner.clone().addScaledVector(back, r);
    const leave = corner.clone().addScaledVector(ahead, r);
    const middle = enter.clone().add(leave).multiplyScalar(0.25).addScaledVector(corner, 0.5);
    out.push(corner.clone().addScaledVector(back, r * 1.5), enter, middle, leave, corner.clone().addScaledVector(ahead, r * 1.5));
  }
  out.push(points[points.length - 1]!);
  // Profiles are written top to bottom on the outside; the lathe wants the opposite order.
  return new THREE.LatheGeometry(out.reverse(), sides);
}

/** Smoothly curved profile, for glass and ceramic. */
export function blown(profile: Profile, sides: number, detail = 40, tension = 0.5): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(profile.map(([x, y]) => vec(x, y, 0)), false, "catmullrom", tension);
  return new THREE.LatheGeometry(curve.getPoints(detail).map((p) => new THREE.Vector2(Math.max(p.x, 0), p.y)).reverse(), sides);
}

export const rod = (radius: number, height: number, sides: number, bevel = 0.012) =>
  turned([[0, height / 2], [radius, height / 2], [radius, -height / 2], [0, -height / 2]], sides, bevel);

/** Flat-sided nut or grip. */
export function prism(sides: number, radius: number, height: number): THREE.BufferGeometry {
  const geometry = new THREE.CylinderGeometry(radius, radius, height, sides).toNonIndexed();
  geometry.computeVertexNormals();
  return geometry;
}

/** Straight runs joined by swept bends. */
export function route(points: readonly Vec[], bend: number): THREE.CurvePath<THREE.Vector3> {
  const path = new THREE.CurvePath<THREE.Vector3>();
  const p = points.map(toVec);
  let from = p[0]!;
  for (let i = 1; i < p.length - 1; i++) {
    const corner = p[i]!;
    const enter = corner.clone().add(p[i - 1]!.clone().sub(corner).setLength(bend));
    const leave = corner.clone().add(p[i + 1]!.clone().sub(corner).setLength(bend));
    path.add(new THREE.LineCurve3(from, enter));
    path.add(new THREE.QuadraticBezierCurve3(enter, corner, leave));
    from = leave;
  }
  path.add(new THREE.LineCurve3(from, p[p.length - 1]!));
  return path;
}

export const spline = (points: readonly Vec[]) => new THREE.CatmullRomCurve3(points.map(toVec), false, "centripetal");

export function tube(curve: THREE.Curve<THREE.Vector3>, radius: number, { sweep, round }: Quality, sides = Math.max(8, Math.round(round / 3))) {
  return new THREE.TubeGeometry(curve, Math.max(6, Math.round(curve.getLength() * sweep)), radius, sides);
}

/** Shows a swept tube from its start up to `amount`, so cable and pipe can grow into place. */
export function grow(mesh: THREE.Mesh, amount: number) {
  const total = mesh.geometry.index!.count;
  const tubeGeometry = mesh.geometry as THREE.TubeGeometry;
  const perRing = tubeGeometry.parameters.radialSegments * 6;
  mesh.geometry.setDrawRange(0, Math.round((total / perRing) * THREE.MathUtils.clamp(amount, 0, 1)) * perRing);
  mesh.visible = amount > 0.001;
}

/** Cross-head screw facing +z. */
export function screw(kit: Kit, at: Vec, radius = 0.045, material: MaterialName = "steel") {
  const [x, y, z] = at;
  kit.add(material, rod(radius, 0.03, 16, 0.008), at, [Math.PI / 2, 0, 0]);
  kit.add("rubber", new THREE.BoxGeometry(radius * 1.25, radius * 0.24, 0.006), [x, y, z + 0.0145], [0, 0, 0.6]);
  kit.add("rubber", new THREE.BoxGeometry(radius * 0.24, radius * 1.25, 0.006), [x, y, z + 0.0145], [0, 0, 0.6]);
}

/** Saddle clip that holds a pipe or conduit to the wall. `vertical` is the direction of the pipe. */
export function saddle(kit: Kit, x: number, y: number, z: number, radius: number, vertical: boolean, material: MaterialName = "white") {
  kit.add(material, rod(radius * 1.22, radius * 1.3, 24, 0.01), [x, y, z], vertical ? [0, 0, 0] : [0, 0, Math.PI / 2]);
  const ear = radius * 2.1;
  for (const side of [-1, 1]) {
    const at: Vec = vertical ? [x + side * ear, y, 0.03] : [x, y + side * ear, 0.03];
    kit.add(material, box(vertical ? radius * 2 : radius * 1.3, vertical ? radius * 1.3 : radius * 2, 0.06, 0.02, 2), at);
    screw(kit, [at[0], at[1], 0.07], radius * 0.36);
  }
}

/** Small printed label, drawn once into a texture. */
export function label(width: number, height: number, draw: (context: CanvasRenderingContext2D, w: number, h: number) => void, z = 0): THREE.Mesh {
  const canvas = document.createElement("canvas");
  canvas.width = width > 1 ? 1024 : 256;
  canvas.height = Math.round((canvas.width * height) / width);
  const context = canvas.getContext("2d")!;
  draw(context, canvas.width, canvas.height);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(width, height),
    new THREE.MeshStandardMaterial({ map, transparent: true, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2 }),
  );
  mesh.position.z = z;
  mesh.userData.ownMaterial = true;
  return mesh;
}

/** Radial glow for lamps and indicators, as an alpha map. */
export function haloTexture(): THREE.Texture {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const context = canvas.getContext("2d")!;
  const gradient = context.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gradient.addColorStop(0, "#d0d0d0");
  gradient.addColorStop(0.16, "#5c5c5c");
  gradient.addColorStop(0.45, "#1c1c1c");
  gradient.addColorStop(1, "#000");
  context.fillStyle = gradient;
  context.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(canvas);
}

/** Frees everything a set created. Shared materials are freed with the material library. */
export function disposeSet(group: THREE.Group) {
  group.traverse((object) => {
    if (!(object instanceof THREE.Mesh || object instanceof THREE.Sprite)) return;
    object.geometry.dispose();
    if (object.userData.ownMaterial) {
      const material = object.material as THREE.MeshStandardMaterial;
      material.map?.dispose();
      material.alphaMap?.dispose();
      material.dispose();
    }
    if (object instanceof THREE.InstancedMesh) object.dispose();
  });
}
