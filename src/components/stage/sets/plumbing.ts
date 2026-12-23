import * as THREE from "three";
import { STATIONS } from "../film";
import { blown, box, grow, Kit, part, prism, rod, route, saddle, span, spline, tube, turned, vec, type SetPiece, type Vec } from "../kit";
import { createFlowMaterial, type MaterialName, type Materials, type StageUniforms } from "../materials";
import type { Quality } from "../quality";

const { lerp } = THREE.MathUtils;
const PIPE = 0.125;
/** Pipes stand this far off the wall. */
const OFF = 0.3;
const ACROSS: Vec = [0, 0, Math.PI / 2];
const TOWARD: Vec = [Math.PI / 2, 0, 0];

/** Solvent-weld socket: the lipped sleeve every PVC fitting ends in. Centred, along y. */
const socket = (sides: number, length = 0.2) =>
  turned([[PIPE * 0.98, length / 2], [0.178, length / 2], [0.178, length / 2 - 0.055], [0.162, length / 2 - 0.065], [0.162, -length / 2], [PIPE * 0.98, -length / 2]], sides, 0.007);

function elbow(kit: Kit, sides: number, material: MaterialName) {
  // Joins a run arriving from -x to one leaving towards -y.
  const bend = new THREE.QuadraticBezierCurve3(vec(-0.2, 0, 0), vec(0, 0, 0), vec(0, -0.2, 0));
  kit.add(material, new THREE.TubeGeometry(bend, 14, 0.16, sides));
  kit.add(material, socket(sides), [-0.26, 0, 0], ACROSS);
  kit.add(material, socket(sides), [0, -0.26, 0], [Math.PI, 0, 0]);
}

function tee(kit: Kit, sides: number, material: MaterialName) {
  kit.add(material, rod(0.162, 0.5, sides), [0, 0, 0], ACROSS);
  kit.add(material, rod(0.162, 0.3, sides), [0, -0.14, 0]);
  kit.add(material, socket(sides), [-0.27, 0, 0], ACROSS);
  kit.add(material, socket(sides), [0.27, 0, 0], [0, 0, -Math.PI / 2]);
  kit.add(material, socket(sides), [0, -0.3, 0], [Math.PI, 0, 0]);
}

/** Threaded union nut with grip ribs, along y. */
function nut(kit: Kit, sides: number, at: Vec, material: MaterialName, radius = 0.205) {
  const [x, y, z] = at;
  kit.add(material, rod(radius, 0.17, sides), at, ACROSS);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    kit.add(material, box(0.15, 0.03, 0.045, 0.01, 1), [x, y + Math.cos(a) * radius, z + Math.sin(a) * radius], [a, 0, 0]);
  }
}

interface Move {
  piece: THREE.Object3D;
  home: THREE.Vector3;
  from: Vec;
  window: readonly [number, number];
  /** Turns made while the fitting is pushed home. */
  twist?: { axis: "x" | "y"; amount: number };
}

/** A real wall of supply plumbing: tee, elbows, union, clear section, ball valve and a tap over a basin. */
export function buildPlumbing(quality: Quality, materials: Materials, uniforms: StageUniforms): SetPiece & { dispose(): void } {
  const group = new THREE.Group();
  group.position.set(...STATIONS.plumbing);
  const sides = quality.round;
  const TOP = 1.0;
  const LOW = -0.95;
  const LEFT = -1.55;
  const RIGHT = 1.75;
  const TAP = 0.12;
  const moves: Move[] = [];
  const bring = (kit: Kit, at: Vec, from: Vec, window: readonly [number, number], twist?: Move["twist"]) => {
    const piece = kit.build();
    group.add(piece);
    moves.push({ piece, home: vec(...at), from, window, twist });
    return piece;
  };
  const run = (length: number, vertical: boolean) => new Kit(materials).add("white", rod(PIPE, length, sides, 0.006), [0, 0, 0], vertical ? [0, 0, 0] : ACROSS);

  // Clips are there from the start, like marked-out positions.
  const fixed = new Kit(materials);
  for (const x of [-3.1, -0.95]) saddle(fixed, x, TOP, OFF, PIPE, false, "slate");
  saddle(fixed, LEFT, 0.02, OFF, PIPE, true, "slate");
  for (const [x, y, vertical] of [[-3.1, TOP, false], [-0.95, TOP, false], [LEFT, 0.02, true]] as const) {
    fixed.add("slate", vertical ? box(0.2, 0.14, 0.26, 0.02, 2) : box(0.14, 0.2, 0.26, 0.02, 2), [x, y, 0.13]);
  }

  // Wall-hung basin.
  const bx = 1.55;
  const by = -1.5;
  const bz = 1.02;
  fixed.contact(bx, by - 0.25, 3, 1.5);
  const oval: Vec = [1.28, 1, 1];
  fixed.add("ceramic", blown([[0.86, 0.3], [0.9, 0.31], [0.93, 0.27], [0.9, 0.16], [0.78, -0.12], [0.52, -0.34], [0.24, -0.44], [0, -0.45]], sides * 1.5, 60, 0.35), [bx, by, bz], [0, 0, 0], oval);
  fixed.add("ceramic", blown([[0, -0.3], [0.2, -0.29], [0.48, -0.2], [0.7, -0.02], [0.8, 0.18], [0.83, 0.28], [0.86, 0.3]], sides * 1.5, 50, 0.35), [bx, by, bz], [0, 0, 0], oval);
  fixed.add("ceramic", box(2.1, 0.62, 0.5, 0.12, 5), [bx, by + 0.0, 0.25]);
  fixed.add("chrome", rod(0.1, 0.03, 24, 0.008), [bx, by - 0.285, bz]);
  fixed.add("chrome", rod(0.09, 1.6, 24), [bx, by - 1.2, bz - 0.1]);
  group.add(fixed.build());

  // Supply and tee.
  bring(run(3.6, false), [LEFT - 0.27 - 1.72, TOP, OFF], [-3.6, 0, 0], [0.0, 0.12]);
  const teeKit = new Kit(materials);
  tee(teeKit, sides, "slate");
  bring(teeKit, [LEFT, TOP, OFF], [0, 0.3, 2.6], [0.05, 0.17], { axis: "x", amount: -1.6 });
  bring(run(1.45, true), [LEFT, (TOP + LOW) / 2, OFF], [0, -3.4, 0.4], [0.1, 0.22]);
  const lowElbow = new Kit(materials);
  elbow(lowElbow, sides, "slate");
  const turnedElbow = bring(lowElbow, [LEFT, LOW, OFF], [-1.6, -1.4, 1.6], [0.15, 0.27], { axis: "y", amount: 2.4 });
  turnedElbow.scale.set(-1, -1, 1);
  bring(run(0.7, false), [LEFT + 0.6, LOW, OFF], [2.6, -0.8, 1.5], [0.2, 0.31]);

  // Angle stop: chrome body with a wheel, feeding the basin through a braided hose.
  const stop = new Kit(materials);
  stop.add("grey", socket(sides, 0.24), [-0.16, 0, 0], ACROSS);
  stop.add("chrome", rod(0.115, 0.42, sides), [0.12, 0, 0], ACROSS);
  stop.add("chrome", prism(6, 0.15, 0.1), [0, 0, 0], ACROSS);
  stop.add("chrome", rod(0.06, 0.3, 20), [0.2, 0, 0.18], TOWARD);
  stop.add("chrome", blown([[0, 0.07], [0.12, 0.06], [0.17, 0], [0.12, -0.05], [0, -0.06]], sides, 24), [0.2, 0, 0.36], TOWARD);
  stop.add("chrome", rod(0.075, 0.22, 20), [0.2, 0.16, 0]);
  stop.add("chrome", prism(6, 0.105, 0.11), [0.2, 0.3, 0]);
  bring(stop, [LEFT + 1.0, LOW, OFF], [0.8, -1.2, 2.4], [0.25, 0.36], { axis: "x", amount: 5 });
  const hose = part(tube(spline([[LEFT + 1.2, LOW + 0.34, OFF], [LEFT + 1.22, LOW + 0.62, OFF + 0.05], [LEFT + 1.62, LOW + 0.72, OFF + 0.22], [LEFT + 2.0, LOW + 0.1, OFF + 0.3], [LEFT + 2.35, LOW - 0.38, OFF + 0.2], [LEFT + 2.62, LOW - 0.75, OFF + 0.1]]), 0.052, quality, 12), materials.steel);
  group.add(hose);

  // Union, clear inspection section, ball valve.
  bring(run(0.62, false), [LEFT + 0.6, TOP, OFF], [0, 2.4, 0.5], [0.16, 0.28]);
  const union = new Kit(materials);
  union.add("slate", socket(sides), [-0.17, 0, 0], ACROSS);
  nut(union, sides, [0.0, 0, 0], "slate");
  union.add("slate", socket(sides), [0.17, 0, 0], [0, 0, -Math.PI / 2]);
  bring(union, [-0.42, TOP, OFF], [0, 1.6, 2.2], [0.24, 0.36], { axis: "x", amount: -7 });
  const sightFrom = -0.32;
  const sightTo = 0.62;
  bring(new Kit(materials).add("clear", new THREE.CylinderGeometry(PIPE, PIPE, sightTo - sightFrom, sides, 1, true), [0, 0, 0], ACROSS), [(sightFrom + sightTo) / 2, TOP, OFF], [0.4, 2.4, 0.6], [0.28, 0.39]);

  const valve = new Kit(materials);
  valve.add("grey", rod(0.2, 0.34, sides), [0, 0, 0], ACROSS);
  valve.add("grey", blown([[0, 0.22], [0.16, 0.18], [0.225, 0], [0.16, -0.18], [0, -0.22]], sides, 30));
  nut(valve, sides, [-0.25, 0, 0], "slate", 0.21);
  nut(valve, sides, [0.25, 0, 0], "slate", 0.21);
  valve.add("slate", socket(sides), [-0.4, 0, 0], ACROSS);
  valve.add("slate", socket(sides), [0.4, 0, 0], [0, 0, -Math.PI / 2]);
  valve.add("grey", rod(0.085, 0.16, 24), [0, 0.25, 0]);
  const lever = new Kit(materials)
    .add("blush", rod(0.12, 0.09, 28), [0, 0, 0])
    .add("blush", box(0.56, 0.07, 0.17, 0.034, 4), [0.3, 0.02, 0])
    .add("steel", rod(0.045, 0.02, 14, 0.005), [0, 0.052, 0])
    .build();
  lever.position.y = 0.36;
  bring(valve, [0.98, TOP, OFF], [0.5, 1.4, 2.8], [0.32, 0.44], { axis: "x", amount: 1.2 }).add(lever);

  // Elbow, drop to the tap.
  const highElbow = new Kit(materials);
  elbow(highElbow, sides, "slate");
  bring(highElbow, [RIGHT, TOP, OFF], [2.2, 0.6, 1.2], [0.38, 0.48], { axis: "x", amount: 2.6 });
  bring(run(0.52, true), [RIGHT, 0.52, OFF], [2.4, 0, 0.8], [0.42, 0.5]);

  // Bib tap: wall flange, body, spindle, lever, swept spout.
  const tap = new Kit(materials);
  tap.add("slate", socket(sides, 0.24), [0, 0.2, 0]);
  tap.add("chrome", rod(0.13, 0.36, sides), [0, 0, 0]);
  tap.add("chrome", prism(6, 0.155, 0.1), [0, 0.1, 0]);
  tap.add("chrome", rod(0.11, 0.42, sides), [0, 0, 0.24], TOWARD);
  tap.add("chrome", tube(route([[0, 0, 0.4], [0, 0, 0.82], [0, -0.3, 0.82]], 0.2), 0.085, { ...quality, sweep: 40 }, sides / 2));
  tap.add("chrome", turned([[0.075, 0.06], [0.1, 0.06], [0.1, -0.05], [0.085, -0.06], [0.07, -0.05]], sides / 1.5, 0.008), [0, -0.29, 0.82]);
  tap.add("chrome", rod(0.055, 0.2, 20), [0, 0.13, 0.36]);
  const handle = new Kit(materials)
    .add("chrome", rod(0.08, 0.07, 24), [0, 0, 0])
    .add("chrome", box(0.09, 0.05, 0.42, 0.024, 4), [0, 0.03, 0.17])
    .build();
  handle.position.set(0, 0.25, 0.36);
  bring(tap, [RIGHT, TAP, OFF], [1.2, -0.4, 2.8], [0.44, 0.54], { axis: "y", amount: -2.8 }).add(handle);

  // Water in the clear section, then the stream.
  const inside = new THREE.LineCurve3(vec(sightFrom - 0.05, TOP, OFF), vec(sightTo + 0.05, TOP, OFF));
  const sightFlow = createFlowMaterial(uniforms, inside.getLength());
  const sight = new THREE.Mesh(new THREE.TubeGeometry(inside, 8, PIPE * 0.84, sides / 2), sightFlow);
  sight.renderOrder = 1;
  const mouth = vec(RIGHT, TAP - 0.35, OFF + 0.82);
  const landing = by - 0.2;
  const streamCurve = new THREE.LineCurve3(mouth, vec(mouth.x, landing, mouth.z));
  const streamFlow = createFlowMaterial(uniforms, 1.6, 1.8);
  const streamShape = new THREE.TubeGeometry(streamCurve, 40, 0.062, 16);
  // Falling water speeds up, so the column narrows on the way down.
  const position = streamShape.getAttribute("position") as THREE.BufferAttribute;
  for (let i = 0; i < position.count; i++) {
    const drop = (mouth.y - position.getY(i)) / (mouth.y - landing);
    const narrow = 1 / Math.pow(1 + drop * 3.2, 0.25) + 0.05 * Math.sin(drop * 20);
    position.setX(i, mouth.x + (position.getX(i) - mouth.x) * narrow);
    position.setZ(i, mouth.z + (position.getZ(i) - mouth.z) * narrow);
  }
  const stream = new THREE.Mesh(streamShape, streamFlow);
  stream.renderOrder = 1;
  const pooled = part(new THREE.CircleGeometry(0.62, 40), materials.water, false);
  pooled.rotation.x = -Math.PI / 2;
  pooled.position.set(bx, by - 0.12, bz);
  pooled.scale.set(1.28, 1, 1);
  group.add(sight, stream, pooled);

  // Droplets thrown up where the stream lands.
  const SPLASH = quality.tier === "low" ? 8 : 16;
  const drops = new THREE.InstancedMesh(new THREE.SphereGeometry(0.02, 10, 8), materials.water, SPLASH);
  drops.renderOrder = 3;
  drops.frustumCulled = false;
  group.add(drops);
  const dummy = new THREE.Object3D();

  return {
    group,
    range: [4.15, 6.95],
    update(c, time) {
      for (const { piece, home, from, window, twist } of moves) {
        const arrive = span(c, window[0], window[1]);
        piece.visible = arrive > 0.004;
        const left = 1 - arrive;
        piece.position.set(home.x + from[0] * left, home.y + from[1] * left, home.z + from[2] * left);
        if (twist) piece.rotation[twist.axis] = twist.amount * (1 - span(c, window[0] + 0.02, window[1] + 0.03));
      }
      grow(hose, span(c, 0.34, 0.44));
      // Lever along the pipe means open, as on a real quarter-turn valve.
      lever.rotation.y = lerp(-Math.PI / 2, 0, span(c, 0.52, 0.6));
      sightFlow.uniforms.uFront!.value = span(c, 0.56, 0.68);
      sight.visible = c > 0.56;
      handle.rotation.y = lerp(0, 1.1, span(c, 0.68, 0.74));
      streamFlow.uniforms.uFront!.value = span(c, 0.72, 0.8);
      stream.visible = c > 0.72;
      const filled = span(c, 0.78, 0.96);
      pooled.visible = filled > 0.01;
      pooled.position.y = by - 0.26 + filled * 0.16 + Math.sin(time * 5) * 0.003;
      pooled.scale.set(1.28 * (0.55 + 0.5 * filled), 0.55 + 0.5 * filled, 1);
      drops.visible = c > 0.8;
      if (drops.visible) {
        for (let i = 0; i < SPLASH; i++) {
          const life = (time * 1.5 + i * 0.37) % 1;
          const angle = i * 2.4 + Math.floor(time * 1.5 + i * 0.37) * 1.3;
          const reach = 0.1 + (i % 4) * 0.07;
          dummy.position.set(mouth.x + Math.cos(angle) * reach * life, by - 0.1 + life * (1 - life) * (0.55 + (i % 3) * 0.2), mouth.z + Math.sin(angle) * reach * life);
          dummy.scale.setScalar(1 - life * 0.6);
          dummy.updateMatrix();
          drops.setMatrixAt(i, dummy.matrix);
        }
        drops.instanceMatrix.needsUpdate = true;
      }
    },
    dispose() {
      sightFlow.dispose();
      streamFlow.dispose();
    },
  };
}
