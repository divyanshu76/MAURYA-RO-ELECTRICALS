import * as THREE from "three";
import { span, type Vec } from "./kit";

/**
 * The film runs on one number. Whole steps alternate between travelling and working:
 *   0 opening, 0-1 travel, 1-2 wiring, 2-3 travel, 3-4 lighting, 4-5 travel, 5-6 plumbing,
 *   6-7 travel, 7-8 RO purifier.
 * Stations stand side by side along one long wall, so the camera walks through a single building.
 */
export type SetName = "wiring" | "lighting" | "plumbing" | "ro";
export const WALL = -3;
export const STATIONS: Record<SetName, Vec> = {
  wiring: [11, 3.2, WALL],
  lighting: [20.5, 3.2, WALL],
  plumbing: [32, 3.2, WALL],
  ro: [41, 3.2, WALL],
};
/** The partition between the plastered rooms and the tiled ones. */
export const PARTITION = 26.4;
export const CHAPTERS: Record<SetName, number> = { wiring: 1, lighting: 3, plumbing: 5, ro: 7 };
export const FILM_END = 8;

interface Shot {
  at: number;
  /** x, y, z of the subject, radius to fit in frame, azimuth, elevation. */
  values: readonly number[];
}

const shot = (set: SetName | null, at: number, [x, y, z]: Vec, radius: number, azimuth: number, elevation: number): Shot => {
  const [ox, oy, oz] = set ? STATIONS[set] : [0, 0, 0];
  return { at: set ? CHAPTERS[set] + at : at, values: [ox + x, oy + y, oz + z, radius, azimuth, elevation] };
};

const shots: Shot[] = [
  shot(null, 0, [2.2, 0.1, 0.3], 2.45, 0.02, 0.07),
  shot(null, 0.5, [1.75, 1.15, 0.9], 1.15, -0.4, 0.12),
  // Along the cable to the junction box, then back to see the finished board.
  shot("wiring", 0, [-3.4, -0.1, 0.4], 1.15, -0.55, 0.16),
  shot("wiring", 0.22, [-2.25, 0.02, 0.2], 0.86, -0.3, 0.12),
  shot("wiring", 0.42, [-1.9, 0.0, 0.2], 1.05, -0.12, 0.1),
  shot("wiring", 0.64, [-0.05, 0.1, 0.2], 2.3, 0.1, 0.06),
  shot("wiring", 0.86, [0.95, -0.95, 0.2], 1.5, 0.26, 0.08),
  shot("wiring", 1, [0.15, 0.0, 0.2], 2.45, 0.12, 0.05),
  // Bulb close-up, then out to the lit room.
  shot("lighting", 0, [0.3, 0.55, 1.3], 1.5, -0.3, -0.04),
  shot("lighting", 0.3, [0.3, 0.72, 1.4], 0.92, -0.14, -0.05),
  shot("lighting", 0.52, [-0.55, 0.1, 0.9], 1.5, 0.12, 0.0),
  shot("lighting", 0.75, [-0.1, 0.35, 0.9], 2.05, 0.22, 0.01),
  shot("lighting", 1, [0.05, 0.3, 0.9], 2.2, 0.08, 0.02),
  // Follow the water from the supply to the tap.
  shot("plumbing", 0, [-1.1, 0.35, 0.2], 1.7, -0.42, 0.12),
  shot("plumbing", 0.32, [-0.4, 0.3, 0.25], 1.75, -0.2, 0.12),
  shot("plumbing", 0.55, [0.3, 0.95, 0.25], 1.0, -0.12, 0.16),
  shot("plumbing", 0.78, [1.35, -0.3, 0.6], 1.6, 0.26, 0.17),
  shot("plumbing", 1, [0.2, -0.2, 0.4], 2.3, 0.16, 0.13),
  // Cabinet, filters, pump, tank, glass.
  shot("ro", 0, [0, 0.0, 0.6], 2.25, -0.3, 0.1),
  shot("ro", 0.26, [-0.1, 0.55, 0.7], 1.35, -0.12, 0.08),
  shot("ro", 0.44, [-0.1, 0.85, 0.7], 1.02, 0.06, 0.08),
  shot("ro", 0.58, [-0.55, 0.3, 0.7], 0.72, 0.24, 0.12),
  shot("ro", 0.74, [0.2, 0.1, 0.7], 1.45, 0.14, 0.08),
  shot("ro", 0.9, [0.1, -1.05, 1.2], 0.95, 0.2, 0.12),
  shot("ro", 1, [0, -0.1, 0.7], 2.15, 0.14, 0.08),
];

const count = shots[0]!.values.length;
/** Smooth tangents at every shot, so the camera glides through them instead of stopping at each one. */
const tangents = shots.map((current, i) => {
  const before = shots[i - 1];
  const after = shots[i + 1];
  return current.values.map((value, k) => {
    if (!before || !after) return 0;
    const left = (value - before.values[k]!) / (current.at - before.at);
    const right = (after.values[k]! - value) / (after.at - current.at);
    // Monotone where possible: no overshoot past a composed frame.
    return left * right <= 0 ? 0 : (2 * left * right) / (left + right);
  });
});

export interface CameraFrame {
  target: THREE.Vector3;
  radius: number;
  azimuth: number;
  elevation: number;
}

export function cameraAt(film: number, out: CameraFrame): CameraFrame {
  const p = THREE.MathUtils.clamp(film, 0, FILM_END);
  let i = 0;
  while (i < shots.length - 2 && shots[i + 1]!.at < p) i++;
  const a = shots[i]!;
  const b = shots[i + 1]!;
  const width = b.at - a.at;
  const t = THREE.MathUtils.clamp((p - a.at) / width, 0, 1);
  const t2 = t * t;
  const t3 = t2 * t;
  const v: number[] = [];
  for (let k = 0; k < count; k++) {
    v.push(
      (2 * t3 - 3 * t2 + 1) * a.values[k]! + (t3 - 2 * t2 + t) * width * tangents[i]![k]! +
      (3 * t2 - 2 * t3) * b.values[k]! + (t3 - t2) * width * tangents[i + 1]![k]!,
    );
  }
  out.target.set(v[0]!, v[1]!, v[2]!);
  out.radius = v[3]!;
  out.azimuth = v[4]!;
  out.elevation = v[5]!;
  return out;
}

export const chapterProgress = (set: SetName, film: number) => THREE.MathUtils.clamp(film - CHAPTERS[set], 0, 1);

/** The moment the lamp comes on, within the lighting chapter. */
const LAMP_ON = [0.56, 0.78] as const;
export const lampAt = (film: number) => span(chapterProgress("lighting", film), ...LAMP_ON);

/** How bright the room is without the lamp: evening falls before the light is switched on. */
export function daylightAt(film: number): number {
  const dusk = span(film, 2.35, 3.05);
  const lit = lampAt(film);
  const dawn = span(film, 4.1, 4.75);
  return THREE.MathUtils.lerp(THREE.MathUtils.lerp(1, 0.44 + 0.08 * lit, dusk), 1, dawn);
}

/** 0 in the plastered rooms, 1 once past the partition. */
export const waterRoomAt = (film: number) => span(film, 4.3, 4.85);
