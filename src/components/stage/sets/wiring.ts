import * as THREE from "three";
import { STATIONS } from "../film";
import { box, grow, haloTexture, Kit, label, part, prism, rod, route, saddle, screw, span, spline, tube, turned, type SetPiece, type Vec } from "../kit";
import type { Materials } from "../materials";
import type { Quality } from "../quality";

const { lerp } = THREE.MathUtils;
const JUNCTION: Vec = [-2.3, 0, 0];
const BOARD: Vec = [0.65, 1.12, 0];
const SWITCHES: Vec = [0.85, -1.2, 0];
const CORES = ["live", "neutral", "earth"] as const;
const FACE: Vec = [Math.PI / 2, 0, 0];

/** Junction box, distribution board with MCBs, and a modular switchboard, joined by surface conduit. */
export function buildWiring(quality: Quality, materials: Materials): SetPiece {
  const group = new THREE.Group();
  group.position.set(...STATIONS.wiring);
  const sides = quality.round;
  const fixed = new Kit(materials);

  // Junction box, open while the joints are made.
  const [jx, jy] = JUNCTION;
  fixed.contact(jx, jy - 0.05, 2.1, 2.1);
  fixed.add("ivory", box(1.2, 1.2, 0.05, 0.02), [jx, jy, 0.03]);
  for (const s of [-1, 1]) {
    fixed.add("ivory", box(0.07, 1.2, 0.42, 0.025), [jx + s * 0.565, jy, 0.21]);
    fixed.add("ivory", box(1.2, 0.07, 0.42, 0.025), [jx, jy + s * 0.565, 0.21]);
    for (const t of [-1, 1]) {
      fixed.add("ivory", rod(0.075, 0.36, 16), [jx + s * 0.46, jy + t * 0.46, 0.2], FACE);
      fixed.add("brass", rod(0.03, 0.02, 12, 0.004), [jx + s * 0.46, jy + t * 0.46, 0.385], FACE);
    }
  }
  // Cable gland where the cable enters.
  const across: Vec = [0, 0, Math.PI / 2];
  fixed.add("slate", prism(6, 0.3, 0.12), [jx - 0.67, jy, 0.2], across);
  fixed.add("slate", turned([[0.2, 0.1], [0.235, 0.1], [0.275, 0.02], [0.275, -0.08], [0.2, -0.08]], sides), [jx - 0.8, jy, 0.2], across);

  // Three-way terminal block on its rail.
  fixed.add("steel", box(0.3, 0.92, 0.03, 0.008, 2), [jx + 0.02, jy, 0.07]);
  for (let i = 0; i < 3; i++) {
    const y = jy + (1 - i) * 0.27;
    fixed.add("white", box(0.36, 0.23, 0.2, 0.025), [jx + 0.02, y, 0.18]);
    for (const s of [-1, 1]) fixed.add("brass", rod(0.05, 0.05, 16, 0.006), [jx + 0.02 + s * 0.19, y, 0.18], across);
  }

  // Distribution board: enclosure, rail, breakers behind a window.
  const [bx, by] = BOARD;
  fixed.contact(bx, by - 0.07, 3.35, 2.25);
  fixed.add("ivory", box(2.4, 1.42, 0.3, 0.07, 4), [bx, by, 0.16]);
  fixed.add("white", box(2.24, 1.26, 0.05, 0.02), [bx, by, 0.325]);
  fixed.add("deep", box(2.0, 0.78, 0.03, 0.03), [bx, by + 0.03, 0.345]);
  fixed.add("steel", box(1.94, 0.11, 0.03, 0.006, 2), [bx, by + 0.03, 0.365]);
  for (const s of [-1, 1]) for (const t of [-1, 1]) screw(fixed, [bx + s * 1.03, by + t * 0.54, 0.355], 0.036);

  const levers: THREE.Group[] = [];
  const breakers = [
    { width: 0.44, mark: "C32", poles: 2 },
    ...["C6", "C10", "C16", "C16", "C20", "C6"].map((mark) => ({ width: 0.215, mark, poles: 1 })),
  ];
  let x = bx - 0.9;
  breakers.forEach(({ width, mark, poles }, i) => {
    const centre = x + width / 2;
    x += width + 0.012;
    const y = by + 0.03;
    fixed.add("white", box(width, 0.7, 0.12, 0.018), [centre, y, 0.42]);
    fixed.add("white", box(width, 0.34, 0.1, 0.02), [centre, y, 0.5]);
    fixed.add("rubber", box(width * 0.62, 0.21, 0.02, 0.008, 2), [centre, y - 0.01, 0.548]);
    for (let pole = 0; pole < poles; pole++) {
      const px = centre + (pole - (poles - 1) / 2) * 0.215;
      for (const t of [-1, 1]) screw(fixed, [px, y + t * 0.285, 0.482], 0.034);
    }
    const lever = new Kit(materials)
      .add(i === 0 ? "live" : "slate", box(width * 0.56, 0.09, 0.15, 0.02), [0, 0, 0.075])
      .add(i === 0 ? "live" : "slate", rod(0.045, width * 0.56, 12, 0.004), [0, 0, 0], across)
      .build();
    lever.position.set(centre, y - 0.01, 0.55);
    levers.push(lever);
    group.add(lever);
    const print = label(width * 0.8, 0.075, (c, w, h) => {
      c.fillStyle = "#2b3536";
      c.font = `700 ${h * 0.92}px sans-serif`;
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText(mark, w / 2, h / 2 + 2);
    });
    print.position.set(centre, y - 0.21, 0.483);
    group.add(print);
  });
  const legend = label(1.9, 0.13, (c, w, h) => {
    c.fillStyle = "#5d6b6b";
    c.font = `600 ${h * 0.36}px sans-serif`;
    c.textBaseline = "middle";
    c.textAlign = "center";
    ["MAIN", "LIGHT", "FAN", "POWER", "KITCHEN", "GEYSER", "RO"].forEach((name, i) => c.fillText(name, w * (0.115 + (i === 0 ? 0 : 0.055 + i * 0.1165)), h / 2));
  });
  legend.position.set(bx, by - 0.46, 0.356);
  group.add(legend);

  // Modular switchboard: four switches, an indicator and a socket.
  const [sx, sy] = SWITCHES;
  fixed.contact(sx, sy - 0.06, 3.1, 1.85);
  fixed.add("grey", box(2.2, 1.12, 0.2, 0.05), [sx, sy, 0.11]);
  fixed.add("ceramic", box(2.3, 1.22, 0.07, 0.034, 4), [sx, sy, 0.24]);
  fixed.add("rubber", box(1.96, 0.86, 0.02, 0.01, 2), [sx, sy, 0.272]);
  const rockers: THREE.Group[] = [];
  for (let i = 0; i < 4; i++) {
    const rocker = new Kit(materials)
      .add("white", box(0.265, 0.82, 0.1, 0.03, 4), [0, 0, 0.03])
      .add("live", box(0.05, 0.016, 0.006, 0.002, 1), [0, 0.31, 0.081])
      .build();
    rocker.position.set(sx - 0.83 + i * 0.283, sy, 0.27);
    rockers.push(rocker);
    group.add(rocker);
  }
  fixed.add("white", box(0.16, 0.82, 0.08, 0.02), [sx + 0.255, sy, 0.3]);
  fixed.add("white", box(0.58, 0.82, 0.08, 0.03), [sx + 0.65, sy, 0.3]);
  fixed.add("ivory", rod(0.25, 0.02, sides, 0.006), [sx + 0.65, sy, 0.345], FACE);
  for (const [hx, hy, r] of [[0, 0.13, 0.05], [-0.115, -0.075, 0.036], [0.115, -0.075, 0.036]] as const) {
    fixed.add("rubber", rod(r, 0.02, 20, 0.003), [sx + 0.65 + hx, sy + hy, 0.348], FACE);
  }
  // Neon indicator lens beside the switches.
  const lens = part(new THREE.SphereGeometry(0.045, 20, 12), materials.neon, false);
  lens.scale.z = 0.5;
  lens.position.set(sx + 0.255, sy + 0.2, 0.34);
  group.add(lens);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ alphaMap: haloTexture(), color: "#ff9d86", transparent: true, opacity: 0, depthWrite: false, toneMapped: false }));
  glow.scale.setScalar(0.8);
  glow.position.set(sx + 0.255, sy + 0.2, 0.39);
  glow.userData.ownMaterial = true;
  group.add(glow);

  // Conduit clips stay on the wall; the runs grow between them.
  saddle(fixed, -1.1, 0.72, 0.2, 0.095, true);
  saddle(fixed, -1.1, -0.72, 0.2, 0.095, true);
  saddle(fixed, -0.72, -1.2, 0.2, 0.095, false);
  for (const y of [0.25, -0.25]) fixed.add("ivory", rod(0.135, 0.12, sides), [jx + 0.65, y, 0.2], across);
  fixed.add("ivory", rod(0.135, 0.12, sides), [bx - 1.24, by, 0.2], across);
  fixed.add("ivory", rod(0.135, 0.12, sides), [sx - 1.14, sy, 0.13], across);
  group.add(fixed.build());

  const conduits = [
    route([[jx + 0.6, 0.25, 0.2], [-1.1, 0.25, 0.2], [-1.1, by, 0.2], [bx - 1.2, by, 0.2]], 0.22),
    route([[jx + 0.6, -0.25, 0.2], [-1.1, -0.25, 0.2], [-1.1, sy, 0.16], [sx - 1.1, sy, 0.13]], 0.22),
  ].map((curve) => {
    const mesh = part(tube(curve, 0.095, quality, sides / 2), materials.white);
    group.add(mesh);
    return mesh;
  });

  // Cores: in from the cable, into the terminals, out towards the conduits.
  const incoming: THREE.Mesh[] = [];
  const outgoing: THREE.Mesh[] = [];
  const tips: THREE.Mesh[] = [];
  CORES.forEach((colour, i) => {
    const y = (1 - i) * 0.27;
    const inward = spline([[jx - 0.7, (1 - i) * 0.09, 0.2], [jx - 0.5, (1 - i) * 0.11, 0.22], [jx - 0.36, y * 0.8, 0.27], [jx - 0.28, y, 0.2], [jx - 0.2, y, 0.18]]);
    const leave = i < 2 ? 0.25 : -0.25;
    const outward = spline([[jx + 0.24, y, 0.18], [jx + 0.32, y, 0.2], [jx + 0.42, lerp(y, leave, 0.65), 0.27], [jx + 0.52, leave + (i - 1) * 0.03, 0.22], [jx + 0.66, leave + (i - 1) * 0.03, 0.2]]);
    const a = part(tube(inward, 0.052, { ...quality, sweep: 60 }, 12), materials[colour]);
    const b = part(tube(outward, 0.052, { ...quality, sweep: 60 }, 12), materials[colour]);
    const tip = part(rod(0.03, 0.12, 12, 0.004), materials.copper);
    tip.rotation.z = Math.PI / 2;
    tip.position.set(jx - 0.2, y, 0.18);
    incoming.push(a);
    outgoing.push(b);
    tips.push(tip);
    group.add(a, b, tip);
  });
  // Terminal screws, driven home as each core arrives.
  const terminals = CORES.map((_, i) => {
    const pair = new Kit(materials);
    for (const s of [-1, 1]) screw(pair, [s * 0.09, 0, 0], 0.055, "brass");
    const built = pair.build();
    built.position.set(jx + 0.02, (1 - i) * 0.27, 0.34);
    group.add(built);
    return built;
  });

  // The lid closes the finished joint.
  const lid = new Kit(materials);
  lid.add("ivory", box(1.22, 1.22, 0.07, 0.034, 4), [0, 0, 0]);
  lid.add("ivory", box(0.86, 0.86, 0.03, 0.014), [0, 0, 0.042]);
  for (const s of [-1, 1]) for (const t of [-1, 1]) screw(lid, [s * 0.5, t * 0.5, 0.045], 0.05);
  const cover = lid.build();
  group.add(cover);

  const neonOff = new THREE.Color("#5b3a36");
  const neonOn = new THREE.Color("#ff8468").multiplyScalar(1.5);
  return {
    group,
    range: [0.3, 2.95],
    update(c) {
      incoming.forEach((mesh, i) => grow(mesh, span(c, 0.02 + i * 0.05, 0.16 + i * 0.05)));
      tips.forEach((tip, i) => { tip.visible = c > 0.15 + i * 0.05; });
      terminals.forEach((pair, i) => {
        const drive = span(c, 0.17 + i * 0.05, 0.27 + i * 0.05);
        pair.position.z = lerp(0.34, 0.29, drive);
      });
      outgoing.forEach((mesh, i) => grow(mesh, span(c, 0.24 + i * 0.04, 0.36 + i * 0.04)));
      grow(conduits[0]!, span(c, 0.38, 0.58));
      grow(conduits[1]!, span(c, 0.44, 0.64));
      const close = span(c, 0.48, 0.62);
      cover.visible = close > 0.001;
      cover.position.set(jx, lerp(-3.4, 0, close), lerp(1.5, 0.455, span(c, 0.54, 0.64)));
      cover.rotation.x = lerp(-0.7, 0, close);
      levers.forEach((lever, i) => { lever.rotation.x = lerp(0.62, -0.62, span(c, 0.6 + i * 0.022, 0.66 + i * 0.022)); });
      rockers.forEach((rocker, i) => { rocker.rotation.x = lerp(0.1, -0.1, i === 0 ? span(c, 0.84, 0.89) : i === 1 ? span(c, 0.93, 0.97) : 0); });
      const live = span(c, 0.78, 0.82);
      materials.neon.color.lerpColors(neonOff, neonOn, live);
      glow.material.opacity = live * 0.9;
    },
  };
}
