import * as THREE from "three";
import { PARTITION, WALL } from "../film";
import { Kit } from "../kit";
import type { Materials } from "../materials";

/** The wall every set hangs on: plaster, a partition end, then glazed tile. */
export function buildWalls(materials: Materials): THREE.Group {
  const kit = new Kit(materials);
  const height = 26;
  const plane = (from: number, to: number, repeat: number) => {
    const geometry = new THREE.PlaneGeometry(to - from, height);
    const uv = geometry.getAttribute("uv") as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * (to - from)) / repeat, (uv.getY(i) * height) / repeat);
    return geometry;
  };
  kit.add("plaster", plane(5, PARTITION, 5), [(5 + PARTITION) / 2, 3.2, WALL]);
  kit.add("tile", plane(PARTITION, 60, 3.4), [(PARTITION + 60) / 2, 3.2, WALL]);
  // The partition stands proud of the wall; the camera passes it between the lit room and the wet rooms.
  kit.add("ceiling", new THREE.BoxGeometry(0.55, height, 2.4), [PARTITION, 3.2, WALL + 1.2]);
  return kit.build();
}
