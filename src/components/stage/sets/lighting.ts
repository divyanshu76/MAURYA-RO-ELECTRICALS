import * as THREE from "three";
import { lampAt, STATIONS } from "../film";
import { blown, box, haloTexture, Kit, rod, screw, span, spline, tube, turned, vec, type SetPiece, type Vec } from "../kit";
import type { Materials } from "../materials";
import type { Quality } from "../quality";

const { lerp } = THREE.MathUtils;
const CEILING = 2.35;
const LAMP: Vec = [0.3, 0.72, 1.35];
const DOWNLIGHTS: Vec[] = [[-2.3, CEILING, 1.3], [2.6, CEILING, 1.3], [-4.7, CEILING, 1.3], [5, CEILING, 1.3]];

/** E27 screw thread: one helix pressed into the shell. */
class Thread extends THREE.Curve<THREE.Vector3> {
  override getPoint(t: number, target = vec(0, 0, 0)) {
    const angle = t * Math.PI * 2 * 3.6;
    return target.set(Math.cos(angle) * 0.148, 0.33 - t * 0.21, Math.sin(angle) * 0.148);
  }
}

/** Filament LED bulb at the scale of a real A60: cap, thread, glass envelope, stem and four LED strips. */
function buildBulb(quality: Quality, materials: Materials, strips: THREE.Material): THREE.Group {
  const kit = new Kit(materials);
  const sides = quality.round;
  kit.add("rubber", turned([[0.05, 0.42], [0.09, 0.4], [0.14, 0.35], [0, 0.35]], sides, 0.006));
  kit.add("steel", rod(0.052, 0.025, 20, 0.008), [0, 0.425, 0]);
  kit.add("steel", turned([[0.1, 0.355], [0.142, 0.345], [0.142, 0.1], [0.172, 0.075], [0.172, 0.0], [0.15, -0.02]], sides, 0.01));
  kit.add("steel", new THREE.TubeGeometry(new Thread(), quality.tier === "low" ? 60 : 130, 0.016, 8));
  // Glass stem that carries the LED strips.
  kit.add("glass", blown([[0.12, 0.02], [0.1, -0.05], [0.045, -0.14], [0.034, -0.3], [0.05, -0.36], [0, -0.375]], sides / 2, 24));
  kit.add("steel", rod(0.011, 0.5, 8, 0.002), [0, -0.33, 0]);
  const ends = [-0.24, -0.72] as const;
  const bulb = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    const angle = (i / 4) * Math.PI * 2 + 0.4;
    const top = vec(Math.cos(angle) * 0.1, ends[0], Math.sin(angle) * 0.1);
    const low = vec(Math.cos(angle + 0.7) * 0.17, ends[1], Math.sin(angle + 0.7) * 0.17);
    const strip = new THREE.Mesh(new THREE.CapsuleGeometry(0.017, top.distanceTo(low) - 0.05, 4, 10), strips);
    strip.position.copy(top).add(low).multiplyScalar(0.5);
    strip.quaternion.setFromUnitVectors(vec(0, 1, 0), low.clone().sub(top).normalize());
    bulb.add(strip);
    const wire = { ...quality, sweep: 40 };
    kit.add("steel", tube(spline([[0, -0.2, 0], [top.x * 0.6, -0.19, top.z * 0.6], [top.x, top.y, top.z]]), 0.006, wire, 6));
    kit.add("steel", tube(spline([[0, -0.58, 0], [low.x * 0.5, -0.76, low.z * 0.5], [low.x, low.y, low.z]]), 0.006, wire, 6));
  }
  kit.add("glass", blown([[0.15, 0.0], [0.152, -0.06], [0.185, -0.18], [0.27, -0.34], [0.352, -0.5], [0.378, -0.66], [0.345, -0.82], [0.24, -0.96], [0.1, -1.03], [0, -1.04]], Math.round(sides * 1.3), 60));
  bulb.add(kit.build());
  return bulb;
}

/** An evening room: ceiling with recessed lights, a pendant holder, a wall switch and a shelf to catch the light. */
export function buildLighting(quality: Quality, materials: Materials): SetPiece & { lamp: THREE.Vector3; dispose(): void } {
  const group = new THREE.Group();
  group.position.set(...STATIONS.lighting);
  const sides = quality.round;
  const fixed = new Kit(materials);

  // Ceiling with a shadow gap and a plain cornice.
  // It casts no shadow: daylight comes from the open side of the room, not from above.
  const ceiling = new Kit(materials).add("ceiling", new THREE.BoxGeometry(24, 0.3, 7), [-4.4, CEILING + 0.15, 3.5]).build();
  ceiling.traverse((object) => { object.castShadow = false; });
  group.add(ceiling);
  fixed.add("ceiling", box(24, 0.16, 0.12, 0.03, 2), [-4.4, CEILING - 0.1, 0.06]);

  // Recessed downlights: trim, cone and lens.
  const lens = new THREE.MeshBasicMaterial({ color: "#59625f", toneMapped: false });
  DOWNLIGHTS.forEach(([x, y, z]) => {
    fixed.add("white", turned([[0.24, 0.02], [0.33, 0.02], [0.33, -0.012], [0.31, -0.022], [0.25, -0.012], [0.235, 0.02]], sides, 0.006), [x, y, z]);
    const disc = new THREE.Mesh(new THREE.CircleGeometry(0.24, sides), lens);
    disc.rotation.x = Math.PI / 2;
    disc.position.set(x, y - 0.004, z);
    group.add(disc);
  });

  // Ceiling rose, cord with grip, and the lamp holder.
  const [lx, ly, lz] = LAMP;
  fixed.add("deep", turned([[0, 0.1], [0.36, 0.1], [0.36, 0.05], [0.3, -0.03], [0.09, -0.075], [0, -0.075]], sides), [lx, CEILING - 0.1, lz]);
  for (const s of [-1, 1]) fixed.add("steel", rod(0.03, 0.02, 14, 0.005), [lx + s * 0.22, CEILING - 0.135, lz]);
  fixed.add("deep", turned([[0.03, 0.12], [0.055, 0.1], [0.06, -0.08], [0.03, -0.1]], 20), [lx, CEILING - 0.24, lz]);
  const holder = ly + 0.3;
  fixed.add("rubber", tube(spline([[lx, CEILING - 0.2, lz], [lx + 0.004, (CEILING + holder) / 2, lz], [lx, holder + 0.28, lz]]), 0.03, quality, 12));
  fixed.add("deep", turned([
    [0.035, 0.36], [0.075, 0.34], [0.085, 0.27], [0.15, 0.22], [0.205, 0.14], [0.205, -0.08], [0.225, -0.1], [0.225, -0.17], [0.205, -0.19],
    [0.205, -0.24], [0.17, -0.24], [0.165, 0.1], [0, 0.1],
  ], sides, 0.012), [lx, holder, lz]);
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    fixed.add("deep", box(0.018, 0.16, 0.02, 0.006, 1), [lx + Math.cos(a) * 0.206, holder + 0.03, lz + Math.sin(a) * 0.206], [0, -a, 0]);
  }
  fixed.add("brass", turned([[0.15, 0.08], [0.163, 0.08], [0.163, -0.2], [0.15, -0.2]], sides, 0.004), [lx, holder, lz]);

  // Wall switch, two gang.
  const sx = -1.75;
  const sy = -0.35;
  fixed.contact(sx, sy - 0.05, 1.5, 1.6);
  fixed.add("ceramic", box(0.98, 1.06, 0.08, 0.038, 4), [sx, sy, 0.05]);
  fixed.add("rubber", box(0.66, 0.74, 0.02, 0.008, 2), [sx, sy, 0.085]);
  const rockers = [-1, 1].map((s) => {
    const rocker = new Kit(materials)
      .add("white", box(0.31, 0.7, 0.1, 0.034, 4), [0, 0, 0.03])
      .add("live", box(0.055, 0.016, 0.006, 0.002, 1), [0, 0.26, 0.081])
      .build();
    rocker.position.set(sx + s * 0.165, sy, 0.09);
    group.add(rocker);
    return rocker;
  });

  // Surface conduit from switch to ceiling, so the installation can be read at a glance.
  fixed.add("white", rod(0.075, CEILING - 0.05 - (sy + 0.5), sides / 2), [sx, (CEILING - 0.1 + sy + 0.55) / 2, 0.09]);
  for (const y of [0.75, 1.6]) {
    fixed.add("white", rod(0.092, 0.1, 20, 0.008), [sx, y, 0.09]);
    for (const s of [-1, 1]) {
      fixed.add("white", box(0.13, 0.1, 0.04, 0.014, 2), [sx + s * 0.14, y, 0.022]);
      screw(fixed, [sx + s * 0.15, y, 0.048], 0.027);
    }
  }

  // Shelf with a clay vase, a bowl and books: forms that show soft shadow and warm light.
  const shelf = -1.5;
  fixed.contact(0.9, shelf - 0.22, 4.4, 0.75);
  fixed.add("joinery", box(3.9, 0.13, 0.95, 0.025), [0.9, shelf, 0.49]);
  for (const s of [-1, 1]) fixed.add("deep", box(0.07, 0.32, 0.72, 0.02), [0.9 + s * 1.5, shelf - 0.2, 0.37]);
  const top = shelf + 0.065;
  fixed.add("clay", blown([[0.095, 1.02], [0.12, 1.0], [0.1, 0.86], [0.13, 0.7], [0.3, 0.45], [0.33, 0.26], [0.24, 0.05], [0.17, 0], [0, 0]], sides, 50, 0.4), [1.95, top, 0.5]);
  const stems: Vec[][] = [
    [[1.95, top + 0.5, 0.5], [1.98, top + 1.1, 0.5], [2.2, top + 1.7, 0.55], [2.5, top + 2.05, 0.6]],
    [[1.95, top + 0.5, 0.5], [1.92, top + 1.2, 0.5], [1.78, top + 1.65, 0.45], [1.7, top + 1.98, 0.5]],
    [[1.95, top + 0.5, 0.5], [1.97, top + 1.2, 0.55], [2.05, top + 1.85, 0.7], [2.0, top + 2.35, 0.8]],
  ];
  stems.forEach((points) => {
    const curve = spline(points);
    fixed.add("deep", tube(curve, 0.011, quality, 6));
    for (let i = 0; i < 9; i++) {
      const t = 0.46 + i * 0.065;
      const p = curve.getPointAt(Math.min(t, 1));
      const s = i % 2 ? 1 : -1;
      const leaf = new THREE.SphereGeometry(0.1, 10, 8);
      fixed.add("earth", leaf, [p.x + s * 0.07, p.y + 0.04, p.z + (i % 3) * 0.02], [0.3, i, s * -0.8], [0.42, 1, 0.12]);
    }
  });
  fixed.add("ceramic", blown([[0.34, 0.26], [0.36, 0.25], [0.3, 0.1], [0.16, 0.02], [0.14, 0], [0, 0]], sides, 30, 0.4), [0.98, top, 0.52]);
  fixed.add("ceramic", blown([[0, 0.06], [0.14, 0.07], [0.28, 0.14], [0.34, 0.26]], sides, 24, 0.4), [0.98, top, 0.52]);
  (["slate", "blush", "ivory"] as const).forEach((cover, i) => {
    const w = 0.92 - i * 0.09;
    fixed.add(cover, box(w, 0.1, 0.6, 0.012, 2), [-0.35 + i * 0.03, top + 0.05 + i * 0.105, 0.5], [0, i * 0.12 - 0.08, 0]);
  });
  group.add(fixed.build());

  const strips = new THREE.MeshBasicMaterial({ color: "#d3b27a", toneMapped: false });
  const bulb = buildBulb(quality, materials, strips);
  group.add(bulb);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ alphaMap: haloTexture(), color: "#ffdcb4", transparent: true, opacity: 0, depthWrite: false, toneMapped: false }));
  halo.position.set(lx, ly - 0.5, lz);
  halo.scale.setScalar(4.2);
  halo.renderOrder = 4;
  group.add(halo);

  const stripOff = new THREE.Color("#c9a873");
  const stripOn = new THREE.Color("#fff0d6").multiplyScalar(2.2);
  const lensOff = new THREE.Color("#59625f");
  const lensOn = new THREE.Color("#fff3e2").multiplyScalar(1.15);
  const seated = ly + 0.055;
  return {
    group,
    lamp: vec(...LAMP).add(vec(0, -0.5, 0)).add(group.position),
    range: [2.05, 4.9],
    update(c, _, film) {
      // Rises from below, meets the holder, then screws home: about two and a half turns.
      const rise = span(c, 0.0, 0.22);
      const seat = span(c, 0.2, 0.42);
      bulb.position.set(lerp(1.5, lx, rise), lerp(-1.6, seated - 0.27, rise) + 0.27 * seat, lerp(3.2, lz, rise));
      bulb.rotation.set(lerp(0.75, 0, rise), lerp(-1.2, 0, rise) - seat * Math.PI * 5, lerp(-0.55, 0, rise));
      bulb.visible = film > 2.45;
      const press = span(c, 0.52, 0.57);
      rockers.forEach((rocker, i) => { rocker.rotation.x = lerp(0.1, -0.1, i === 0 ? press : span(c, 0.8, 0.84)); });
      const on = lampAt(film);
      strips.color.lerpColors(stripOff, stripOn, on);
      halo.material.opacity = on * 0.5;
      lens.color.lerpColors(lensOff, lensOn, span(c, 0.82, 0.96));
    },
    dispose() {
      strips.dispose();
      lens.dispose();
      halo.material.alphaMap?.dispose();
      halo.material.dispose();
    },
  };
}
