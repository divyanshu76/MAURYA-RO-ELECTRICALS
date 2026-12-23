import * as THREE from "three";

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
