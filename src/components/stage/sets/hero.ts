import * as THREE from "three";
import { createDroplet } from "../geometry";
import { grow, Kit, part, rod, span, spline, tube, turned, vec, type SetPiece, type Vec } from "../kit";
import { createDropletMaterial, createWaterMaterial, type Materials, type StageUniforms } from "../materials";
import type { Quality } from "../quality";

const DROP: Vec = [2.75, -0.95, 0.5];
const WATER_LEVEL = -2.05;
const CORE_COLOURS = ["live", "neutral", "earth"] as const;

/** Three-core cable: from the junction box on the wall, around one loop, to a freshly prepared end. */
const cablePath = spline([
  [8.12, 3.2, -2.8], [7.3, 3.1, -2.68], [6.4, 2.6, -2.15], [5.3, 2.35, -1.6], [4.0, 1.55, -1.05], [2.9, 0.8, -0.55],
  [1.9, 0.52, -0.15], [1.05, 0.85, 0.12], [0.75, 1.55, 0.3], [1.15, 2.2, 0.42], [1.95, 2.38, 0.5], [2.6, 1.95, 0.6],
  [2.62, 1.35, 0.78], [2.2, 0.98, 1.0],
]);

/** Six strands laid around a seventh, as in real stranded house wire. */
class Strand extends THREE.Curve<THREE.Vector3> {
  constructor(private readonly core: THREE.Curve<THREE.Vector3>, private readonly index: number, private readonly normal: THREE.Vector3) {
    super();
  }
  override getPoint(t: number, target = vec(0, 0, 0)): THREE.Vector3 {
    this.core.getPointAt(Math.min(t, 1), target);
    if (this.index === 0) return target;
    const tangent = this.core.getTangentAt(Math.min(t, 1));
    const side = this.normal.clone().addScaledVector(tangent, -this.normal.dot(tangent)).normalize();
    const up = tangent.cross(side);
    const angle = (this.index / 6) * Math.PI * 2 + t * 9;
    return target.addScaledVector(side, Math.cos(angle) * 0.036).addScaledVector(up, Math.sin(angle) * 0.036);
  }
}

export function buildHero(quality: Quality, materials: Materials, uniforms: StageUniforms): SetPiece & { dispose(): void } {
  const group = new THREE.Group();
  const kit = new Kit(materials);
  kit.add("white", tube(cablePath, 0.2, quality, quality.round / 2));

  const end = cablePath.getPointAt(1);
  const forward = cablePath.getTangentAt(1).normalize();
  const side = vec(0, 1, 0).cross(forward).normalize();
  const up = forward.clone().cross(side);
  const facing = new THREE.Quaternion().setFromUnitVectors(vec(0, 1, 0), forward);
  const turn = new THREE.Euler().setFromQuaternion(facing);
  const turnVec: Vec = [turn.x, turn.y, turn.z];
  // Cut face of the outer sheath, with the filler that packs the three cores.
  kit.add("white", turned([[0.15, 0.02], [0.2, 0.02], [0.2, -0.05], [0.15, -0.05]], quality.round, 0.006), end.toArray(), turnVec);
  kit.add("grey", rod(0.165, 0.03, quality.round), end.toArray(), turnVec);

  const collars: { mesh: THREE.Mesh; curve: THREE.Curve<THREE.Vector3> }[] = [];
  const sleeves: THREE.Mesh[] = [];
  CORE_COLOURS.forEach((colour, i) => {
    const angle = (i / 3) * Math.PI * 2 + 0.5;
    const out = side.clone().multiplyScalar(Math.cos(angle)).addScaledVector(up, Math.sin(angle));
    const at = (along: number, spread: number) => end.clone().addScaledVector(forward, along).addScaledVector(out, spread).toArray();
    const curve = spline([at(-0.08, 0.088), at(0.16, 0.09), at(0.42, 0.17 + i * 0.02), at(0.74 + i * 0.05, 0.36), at(1.02 + i * 0.07, 0.44)]);
    for (let s = 0; s < 7; s++) {
      const strand = new Strand(curve, s, out);
      kit.add("copper", new THREE.TubeGeometry(strand, quality.sweep * 2, 0.0185, quality.tier === "high" ? 8 : 6));
    }
    const sleeve = part(tube(curve, 0.078, quality, quality.round / 2), materials[colour]);
    const collar = part(turned([[0.054, 0.006], [0.078, 0.006], [0.078, -0.02], [0.054, -0.02]], quality.round / 2, 0.004), materials[colour]);
    sleeves.push(sleeve);
    collars.push({ mesh: collar, curve });
    group.add(sleeve, collar);
  });
  group.add(kit.build());

  const dropMaterial = createDropletMaterial(quality.refraction);
  const drop = part(createDroplet(quality.round * 1.4), dropMaterial, false);
  drop.position.set(...DROP);
  const waterMaterial = createWaterMaterial(uniforms);
  const pool = part(new THREE.RingGeometry(0.001, 6, quality.tier === "high" ? 112 : 64, quality.waterRings), waterMaterial, false);
  pool.renderOrder = 0;
  pool.rotation.x = -Math.PI / 2;
  pool.position.set(DROP[0], WATER_LEVEL, DROP[2]);
  group.add(drop, pool);

  const axis = vec(0, 1, 0);
  return {
    group,
    range: [-1, 1.7],
    update(_, time, film) {
      const wet = film < 0.95;
      drop.visible = pool.visible = wet;
      drop.position.y = DROP[1] + Math.sin(time * 0.9) * 0.035;
      const pull = 1 + Math.sin(time * 1.7) * 0.01;
      drop.scale.set(1 / Math.sqrt(pull), pull, 1 / Math.sqrt(pull));
      // The insulation is stripped back as the camera comes in: copper is revealed, core by core.
      sleeves.forEach((sleeve, i) => {
        const amount = THREE.MathUtils.lerp(0.74, 0.36 + i * 0.05, span(film, 0.12 + i * 0.07, 0.55 + i * 0.07));
        grow(sleeve, amount);
        const { mesh, curve } = collars[i]!;
        curve.getPointAt(amount, mesh.position);
        mesh.quaternion.setFromUnitVectors(axis, curve.getTangentAt(amount));
      });
    },
    dispose() {
      dropMaterial.dispose();
      waterMaterial.dispose();
    },
  };
}
