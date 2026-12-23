import * as THREE from "three";
import { STATIONS } from "../film";
import { box, Kit, label, part, prism, rod, route, span, spline, tube, turned, vec, type SetPiece, type Vec } from "../kit";
import { createFlowMaterial, type Materials, type StageUniforms } from "../materials";
import type { Quality } from "../quality";

const { lerp } = THREE.MathUtils;
const ACROSS: Vec = [0, 0, Math.PI / 2];
const TOWARD: Vec = [Math.PI / 2, 0, 0];
const COUNTER = -2.2;
/** Depth at which filters, pump and pipes sit inside the cabinet. */
const MID = 0.52;

/** Pleated sediment cartridge. */
function pleated(radius: number, height: number, folds: number) {
  const shape = new THREE.Shape();
  const steps = folds * 6;
  for (let i = 0; i <= steps; i++) {
    const angle = (i / steps) * Math.PI * 2;
    const r = radius * (0.93 + 0.07 * Math.cos(angle * folds));
    if (i === 0) shape.moveTo(r, 0);
    else shape.lineTo(Math.cos(angle) * r, Math.sin(angle) * r);
  }
  const geometry = new THREE.ExtrudeGeometry(shape, { depth: height, bevelEnabled: false, curveSegments: 1 });
  geometry.rotateX(Math.PI / 2);
  geometry.translate(0, height / 2, 0);
  return geometry;
}

/** Push-fit elbow or straight connector, as used on every purifier. */
function pushFit(kit: Kit, at: Vec, turn: Vec, sides: number) {
  const quaternion = new THREE.Quaternion().setFromEuler(new THREE.Euler(...turn));
  const along = vec(0, 1, 0).applyQuaternion(quaternion);
  const step = (d: number): Vec => [at[0] + along.x * d, at[1] + along.y * d, at[2] + along.z * d];
  kit.add("white", rod(0.072, 0.15, sides / 2, 0.01), step(0.06), turn);
  kit.add("white", prism(6, 0.085, 0.05), step(0.0), turn);
  kit.add("mist", turned([[0.05, 0.022], [0.066, 0.022], [0.066, -0.012], [0.05, -0.012]], sides / 2, 0.005), step(0.148), turn);
}

/** Purifier on a tiled kitchen wall: cabinet, three filter stages, booster pump, tank, tap and a glass. */
export function buildRo(quality: Quality, materials: Materials, uniforms: StageUniforms): SetPiece & { dispose(): void } {
  const group = new THREE.Group();
  group.position.set(...STATIONS.ro);
  const sides = quality.round;
  const room = new Kit(materials);

  // Worktop and drawers.
  room.add("stone", box(9, 0.16, 2.5, 0.03), [0, COUNTER - 0.08, 1.25]);
  room.add("joinery", new THREE.BoxGeometry(8.9, 2.6, 2.2), [0, COUNTER - 1.46, 1.1]);
  for (let i = -2; i <= 2; i++) {
    room.add("joinery", box(1.68, 2.3, 0.06, 0.02), [i * 1.74, COUNTER - 1.42, 2.22]);
    room.add("steel", rod(0.025, 0.7, 12), [i * 1.74, COUNTER - 0.42, 2.31], ACROSS);
  }

  // Water point: supply pipe, angle valve, and the socket on the other side.
  room.contact(-2.3, -0.95, 0.7, 1.9);
  room.add("white", rod(0.1, 1.0, sides), [-2.3, -1.6, 0.2]);
  room.add("grey", rod(0.13, 0.18, sides), [-2.3, -1.08, 0.2]);
  room.add("chrome", rod(0.085, 0.36, sides), [-2.3, -0.86, 0.2]);
  room.add("chrome", prism(6, 0.115, 0.08), [-2.3, -0.96, 0.2]);
  room.add("chrome", rod(0.05, 0.22, 20), [-2.3, -0.85, 0.36], TOWARD);
  const wheel = new Kit(materials)
    .add("blush", box(0.34, 0.09, 0.06, 0.028, 4), [0, 0, 0])
    .add("blush", box(0.09, 0.34, 0.06, 0.028, 4), [0, 0, 0])
    .add("steel", rod(0.04, 0.02, 14, 0.004), [0, 0, 0.034], TOWARD)
    .build();
  wheel.position.set(-2.3, -0.85, 0.49);
  pushFit(room, [-2.3, -0.66, 0.2], [0, 0, 0], sides);
  room.contact(2.35, 1.12, 1.35, 1.35);
  room.add("ceramic", box(0.92, 0.92, 0.08, 0.038, 4), [2.35, 1.15, 0.05]);
  room.add("white", box(0.7, 0.7, 0.04, 0.018), [2.35, 1.15, 0.095]);
  room.add("neutral", rod(0.2, 0.2, sides), [2.35, 1.12, 0.21], TOWARD);
  room.add("neutral", box(0.13, 0.26, 0.12, 0.04), [2.35, 0.98, 0.26]);
  room.add("neutral", tube(spline([[2.35, 0.9, 0.26], [2.34, 0.55, 0.24], [2.1, 0.22, 0.2], [1.75, 0.2, 0.3], [1.42, 0.32, 0.4]]), 0.035, quality, 10));

  // The glass.
  const gx = 0;
  const gz = 1.42;
  room.add("shade", new THREE.PlaneGeometry(0.95, 0.95), [gx, COUNTER + 0.004, gz], [-Math.PI / 2, 0, 0]);
  room.add("glass", turned([[0.25, 0.72], [0.262, 0.72], [0.205, 0], [0, 0]], sides, 0.01), [gx, COUNTER + 0.006, gz]);
  room.add("glass", turned([[0, 0.055], [0.185, 0.055], [0.25, 0.72]], sides, 0.02), [gx, COUNTER + 0.006, gz]);
  group.add(room.build(), wheel);

  // Everything below hangs on the wall as one appliance.
  const unit = new THREE.Group();
  group.add(unit);
  const shell = new Kit(materials);
  shell.contact(0, 0.08, 4.2, 4.6, 0.004);
  shell.add("white", box(2.9, 3.4, 0.1, 0.045, 4), [0, 0.15, 0.08]);
  for (const s of [-1, 1]) {
    shell.add("white", box(0.09, 1.98, 0.92, 0.04), [s * 1.41, 0.87, 0.52]);
    shell.add("slate", box(0.1, 1.44, 0.92, 0.04), [s * 1.4, -0.83, 0.52]);
  }
  shell.add("white", box(2.9, 0.12, 0.94, 0.05, 4), [0, 1.85, 0.52]);
  shell.add("slate", box(2.86, 0.1, 0.92, 0.03), [0, -0.12, 0.52]);
  shell.add("deep", box(2.9, 0.16, 0.96, 0.05, 4), [0, -1.52, 0.52]);
  // Clear storage tank with a level scale.
  shell.add("tank", box(2.68, 1.24, 0.8, 0.07, 4), [0, -0.81, 0.54]);
  for (let i = 0; i < 6; i++) shell.add("white", new THREE.PlaneGeometry(i % 2 ? 0.1 : 0.17, 0.014), [1.12, -1.2 + i * 0.15, 0.945]);

  // Filter stages.
  const stage = (x: number, core: "sediment" | "carbon") => {
    shell.add("white", turned([[0, 0.12], [0.2, 0.12], [0.24, 0.08], [0.275, 0.05], [0.275, -0.13], [0.255, -0.15], [0, -0.15]], sides), [x, 1.52, MID]);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      shell.add("white", box(0.022, 0.13, 0.03, 0.008, 1), [x + Math.cos(a) * 0.275, 1.47, MID + Math.sin(a) * 0.275], [0, -a, 0]);
    }
    shell.add("clear", turned([[0.245, 0], [0.245, -0.72], [0.215, -0.81], [0.1, -0.85], [0, -0.85]], sides, 0.03), [x, 1.38, MID]);
    shell.add("slate", rod(0.05, 0.06, 16), [x, 0.51, MID]);
    shell.add(core, core === "sediment" ? pleated(0.175, 0.7, quality.tier === "low" ? 16 : 26) : rod(0.17, 0.7, sides, 0.01), [x, 1.0, MID]);
    for (const y of [1.36, 0.64]) shell.add("white", rod(0.185, 0.045, sides), [x, y, MID]);
    if (core === "carbon") for (let i = 0; i < 5; i++) shell.add("rubber", rod(0.173, 0.012, sides, 0.003), [x, 0.75 + i * 0.125, MID]);
    pushFit(shell, [x - 0.27, 1.55, MID], [0, 0, Math.PI / 2], sides);
    pushFit(shell, [x + 0.27, 1.55, MID], [0, 0, -Math.PI / 2], sides);
    // Wall clip.
    shell.add("steel", box(0.42, 0.06, 0.2, 0.01, 2), [x, 1.2, 0.2]);
  };
  stage(-0.86, "sediment");
  stage(-0.08, "carbon");

  // Membrane housing: opaque pressure vessel with a screw cap.
  const mx = 0.66;
  shell.add("white", rod(0.185, 0.88, sides, 0.05), [mx, 1.0, MID]);
  shell.add("white", turned([[0, 0.11], [0.15, 0.11], [0.225, 0.07], [0.225, -0.11], [0.19, -0.12]], sides), [mx, 1.48, MID]);
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    shell.add("white", box(0.022, 0.13, 0.034, 0.008, 1), [mx + Math.cos(a) * 0.225, 1.46, MID + Math.sin(a) * 0.225], [0, -a, 0]);
  }
  for (const y of [1.18, 0.78]) shell.add("steel", turned([[0.186, 0.03], [0.198, 0.03], [0.198, -0.03], [0.186, -0.03]], sides, 0.004), [mx, y, MID]);
  for (const y of [1.18, 0.78]) shell.add("steel", box(0.2, 0.06, 0.3, 0.01, 2), [mx, y, 0.26]);
  pushFit(shell, [mx - 0.08, 1.58, MID], [0, 0, 0], sides);
  pushFit(shell, [mx + 0.1, 1.58, MID - 0.05], [0, 0, 0], sides);
  pushFit(shell, [mx, 0.56, MID], [Math.PI, 0, 0], sides);

  // Power supply with vents.
  shell.add("deep", box(0.4, 0.62, 0.34, 0.03), [1.1, 0.42, 0.42]);
  for (let i = 0; i < 6; i++) shell.add("rubber", box(0.26, 0.02, 0.01, 0.004, 1), [1.1, 0.56 - i * 0.05, 0.593]);
  shell.add("live", tube(spline([[0.95, 0.14, 0.5], [0.8, 0.02, 0.6], [0.2, -0.02, 0.62], [-0.6, -0.02, 0.4], [-1.12, 0.02, 0.4], [-1.2, 0.16, 0.5]]), 0.016, quality, 8));
  shell.add("neutral", tube(spline([[1.0, 0.14, 0.5], [0.82, 0.0, 0.66], [0.2, -0.04, 0.68], [-0.6, -0.04, 0.46], [-1.16, 0.0, 0.46], [-1.2, 0.12, 0.56]]), 0.016, quality, 8));

  // Drain line for the reject water.
  shell.add("grey", tube(route([[mx + 0.1, 1.68, MID - 0.05], [mx + 0.1, 1.76, MID - 0.05], [1.31, 1.76, MID - 0.05], [1.31, -0.02, MID - 0.05]], 0.07), 0.04, quality, 12));
  unit.add(shell.build());
  const drain = part(tube(spline([[1.44, -0.3, 0.3], [1.72, -0.42, 0.28], [1.86, -0.9, 0.22], [1.88, -1.6, 0.2], [1.92, -2.15, 0.24]]), 0.04, quality, 12), materials.grey);
  unit.add(drain);

  // Booster pump: ribbed motor can, three-chamber head, ports, bolts, rubber-footed bracket.
  const pump = new Kit(materials);
  pump.add("steel", rod(0.19, 0.62, sides, 0.03), [-0.36, 0, 0], ACROSS);
  pump.add("deep", turned([[0.19, 0.04], [0.2, 0.03], [0.2, -0.03], [0.19, -0.04]], sides, 0.006), [-0.61, 0, 0], ACROSS);
  pump.add("deep", rod(0.12, 0.06, sides), [-0.69, 0, 0], ACROSS);
  for (const s of [-1, 1]) pump.add("brass", box(0.05, 0.02, 0.05, 0.004, 1), [-0.735, s * 0.06, 0]);
  pump.add("deep", rod(0.215, 0.07, sides), [-0.02, 0, 0], ACROSS);
  pump.add("deep", box(0.13, 0.4, 0.4, 0.09, 4), [0.08, 0, 0]);
  pump.add("rubber", rod(0.2, 0.025, sides, 0.004), [0.155, 0, 0], ACROSS);
  pump.add("deep", rod(0.205, 0.13, sides, 0.035), [0.23, 0, 0], ACROSS);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + Math.PI / 2;
    pump.add("deep", rod(0.075, 0.05, 24, 0.012), [0.305, Math.sin(a) * 0.095, Math.cos(a) * 0.095], ACROSS);
  }
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    pump.add("steel", prism(6, 0.022, 0.03), [0.305, Math.sin(a) * 0.17, Math.cos(a) * 0.17], ACROSS);
  }
  pushFit(pump, [0.17, 0.19, 0], [0, 0, 0], sides);
  pushFit(pump, [0.2, 0, 0.2], TOWARD, sides);
  pump.add("steel", box(0.72, 0.022, 0.5, 0.006, 2), [-0.28, -0.235, 0]);
  pump.add("steel", box(0.022, 0.34, 0.42, 0.006, 2), [0.02, -0.08, 0]);
  for (const x of [-0.56, 0.0]) for (const z of [-0.19, 0.19]) {
    pump.add("rubber", turned([[0.03, 0.035], [0.05, 0.03], [0.036, 0.0], [0.052, -0.03], [0.03, -0.035]], 20, 0.006), [x, -0.265, z]);
    pump.add("steel", rod(0.024, 0.02, 12, 0.004), [x, -0.215, z]);
  }
  const plate = label(0.36, 0.2, (c, w, h) => {
    c.fillStyle = "#eef2f1";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#333f40";
    c.font = `700 ${h * 0.24}px sans-serif`;
    c.fillText("BOOSTER PUMP", w * 0.07, h * 0.36, w * 0.86);
    c.font = `500 ${h * 0.17}px sans-serif`;
    c.fillText("24 V DC", w * 0.07, h * 0.64);
    c.fillText("INLET / OUTLET", w * 0.07, h * 0.86);
  });
  // Bend the sticker around the motor can.
  const sticker = new THREE.CylinderGeometry(0.1925, 0.1925, 0.36, 24, 1, true, -0.55, 1.1);
  sticker.rotateZ(Math.PI / 2);
  plate.geometry.dispose();
  const uv = sticker.getAttribute("uv") as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, 1 - uv.getY(i), uv.getX(i));
  plate.geometry = sticker;
  plate.position.set(-0.34, 0, 0);
  const pumpGroup = pump.build();
  pumpGroup.add(plate);
  const pumpHome = vec(-0.42, 0.235, MID + 0.04);
  pumpGroup.position.copy(pumpHome);
  unit.add(pumpGroup);
  const lamp = part(new THREE.SphereGeometry(0.026, 14, 10), materials.ready, false);
  lamp.position.set(1.1, 0.66, 0.595);
  unit.add(lamp);

  // Purified-water tap.
  const tap = new Kit(materials);
  tap.add("chrome", rod(0.115, 0.05, sides), [0, -1.1, 0.97], TOWARD);
  tap.add("slate", rod(0.075, 0.34, sides), [0, -1.1, 1.12], TOWARD);
  tap.add("slate", turned([[0, 0.17], [0.085, 0.15], [0.095, 0.05], [0.08, -0.12], [0.055, -0.2], [0.04, -0.2]], sides), [0, -1.1, 1.36]);
  unit.add(tap.build());
  const lever = new Kit(materials)
    .add("mist", box(0.1, 0.045, 0.34, 0.02, 4), [0, 0.02, 0.13])
    .add("mist", rod(0.05, 0.06, 20), [0, 0, 0])
    .build();
  lever.position.set(0, -0.92, 1.36);
  unit.add(lever);

  // Water path, in the order the water travels.
  const p = MID;
  const pumpIn: Vec = [pumpHome.x + 0.17, pumpHome.y + 0.36, pumpHome.z];
  const pumpOut: Vec = [pumpHome.x + 0.2, pumpHome.y, pumpHome.z + 0.36];
  const lines: { points: Vec[]; bend: number; window: [number, number] }[] = [
    { points: [[-2.3, -0.5, 0.2], [-2.3, 0.42, 0.2], [-1.72, 0.42, 0.2], [-1.72, 0.42, p], [-1.26, 0.42, p], [-1.26, 1.55, p], [-1.14, 1.55, p]], bend: 0.11, window: [0.28, 0.37] },
    { points: [[-0.5, 1.55, p], [-0.44, 1.55, p]], bend: 0.02, window: [0.4, 0.42] },
    { points: [[0.34, 1.55, p], [0.4, 1.55, p], [0.4, 0.66, p], [pumpIn[0], 0.66, pumpIn[2]], pumpIn], bend: 0.05, window: [0.45, 0.51] },
    { points: [pumpOut, [pumpOut[0], pumpOut[1], 0.98], [mx, pumpOut[1], 0.98], [mx, pumpOut[1], p], [mx, 0.4, p]], bend: 0.07, window: [0.55, 0.62] },
    { points: [[mx - 0.08, 1.74, p], [mx - 0.08, 1.79, p], [0.42, 1.79, p + 0.2], [0.42, -0.1, p + 0.2]], bend: 0.045, window: [0.66, 0.73] },
  ];
  const clear = new Kit(materials);
  const flows = lines.map(({ points, bend, window }) => {
    const curve = route(points, bend);
    clear.add("clear", tube(curve, 0.047, { ...quality, sweep: Math.max(quality.sweep, 18) }, 14));
    const length = curve.getLength();
    const material = createFlowMaterial(uniforms, length, 0.9);
    const mesh = new THREE.Mesh(tube(curve, 0.034, { ...quality, sweep: Math.max(quality.sweep, 18) }, 10), material);
    mesh.renderOrder = 1;
    unit.add(mesh);
    return { mesh, material, window };
  });
  unit.add(clear.build());

  // Water standing in the two clear housings, then in the tank and the glass.
  const fill = (geometry: THREE.BufferGeometry, x: number, y: number, z: number, parent: THREE.Object3D) => {
    geometry.computeBoundingBox();
    geometry.translate(0, -geometry.boundingBox!.min.y, 0);
    const mesh = part(geometry, materials.water, false);
    mesh.renderOrder = 1;
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  };
  const housings = [-0.86, -0.08].map((x) => fill(rod(0.232, 0.78, sides, 0.05), x, 0.57, MID, unit));
  const tank = fill(box(2.6, 1.14, 0.72, 0.05), 0, -1.4, 0.54, unit);
  const drink = fill(turned([[0, 0.6], [0.236, 0.6], [0.186, 0], [0, 0]], sides, 0.01), gx, COUNTER + 0.066, gz - 0.06 + 0.06, group);
  const intoTank = createFlowMaterial(uniforms, 1.2, 1.5);
  const falling = new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(vec(0.42, -0.12, p + 0.2), vec(0.42, -1.38, p + 0.2)), 20, 0.026, 10), intoTank);
  falling.renderOrder = 1;
  unit.add(falling);
  const pour = createFlowMaterial(uniforms, 1, 1.7);
  const stream = new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(vec(0, -1.3, 1.36), vec(0, COUNTER + 0.07, 1.4)), 24, 0.032, 12), pour);
  stream.renderOrder = 1;
  group.add(stream);

  // Front cover: lifts off to show the working parts.
  const front = new Kit(materials);
  front.add("white", box(2.9, 1.98, 0.1, 0.05, 5), [0, 0, 0]);
  front.add("deep", box(2.62, 0.34, 0.03, 0.014, 3), [0, -0.72, 0.045]);
  front.add("mist", box(2.62, 1.22, 0.02, 0.01, 2), [0, 0.16, 0.046]);
  const cover = front.build();
  const caption = label(1.5, 0.15, (c, w, h) => {
    c.fillStyle = "#f1f7f7";
    c.font = `600 ${h * 0.8}px sans-serif`;
    c.textBaseline = "middle";
    c.fillText("RO WATER PURIFIER", 0, h / 2, w);
  });
  caption.position.set(-0.46, -0.72, 0.064);
  cover.add(caption);
  for (let i = 0; i < 3; i++) {
    const dot = part(new THREE.CircleGeometry(0.03, 20), materials.ready, false);
    dot.position.set(0.72 + i * 0.2, -0.72, 0.064);
    cover.add(dot);
  }
  unit.add(cover);

  const off = new THREE.Color("#3d4d4d");
  const on = new THREE.Color("#a9f0e2").multiplyScalar(1.25);
  return {
    group,
    range: [6.15, 9],
    update(c, time, film) {
      const arrive = span(film, 6.55, 7.05);
      unit.position.set(0, lerp(0.35, 0, arrive), lerp(2.6, 0, arrive));
      unit.rotation.y = lerp(0.35, 0, arrive);
      const lift = span(c, 0.13, 0.27);
      cover.position.set(0, 0.87 + 5 * span(c, 0.17, 0.32), 1.02 + lift * 1.5);
      cover.rotation.x = -0.3 * lift;
      cover.visible = lift < 0.999 || c < 0.31;
      wheel.rotation.z = lerp(0, 2.4, span(c, 0.24, 0.31));
      flows.forEach(({ mesh, material, window }) => {
        material.uniforms.uFront!.value = span(c, window[0], window[1]);
        mesh.visible = c > window[0];
      });
      housings.forEach((mesh, i) => {
        const level = span(c, 0.36 + i * 0.055, 0.42 + i * 0.05);
        mesh.visible = level > 0.01;
        mesh.scale.y = Math.max(level, 0.01);
      });
      const running = span(c, 0.5, 0.55);
      materials.ready.color.lerpColors(off, on, running);
      const hum = quality.tier === "low" ? 0 : running * 0.0022;
      pumpGroup.position.set(pumpHome.x, pumpHome.y + Math.sin(time * 71) * hum, pumpHome.z + Math.cos(time * 63) * hum);
      intoTank.uniforms.uFront!.value = span(c, 0.72, 0.76);
      falling.visible = c > 0.72;
      const level = lerp(0.03, 0.72, span(c, 0.74, 0.9));
      tank.visible = c > 0.74;
      tank.scale.y = level + Math.sin(time * 1.4) * 0.0015;
      lever.rotation.x = lerp(0, 0.42, span(c, 0.82, 0.86));
      pour.uniforms.uFront!.value = span(c, 0.84, 0.88);
      stream.visible = c > 0.84;
      const glass = span(c, 0.87, 0.99);
      drink.visible = glass > 0.01;
      drink.scale.set(lerp(0.82, 1, glass), Math.max(glass * 0.92, 0.01), lerp(0.82, 1, glass));
    },
    dispose() {
      flows.forEach(({ material }) => material.dispose());
      intoTank.dispose();
      pour.dispose();
    },
  };
}
