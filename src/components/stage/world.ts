import * as THREE from "three";
import { daylightAt, lampAt, STATIONS, WALL, waterRoomAt, chapterProgress, type SetName } from "./film";
import { createStudioEnvironment } from "./geometry";
import { disposeSet, type SetPiece } from "./kit";
import { createBackdropMaterial, createMaterials, createStageUniforms, type Materials } from "./materials";
import type { Quality } from "./quality";
import { buildWalls } from "./sets/building";
import { buildHero } from "./sets/hero";
import { buildLighting } from "./sets/lighting";
import { buildPlumbing } from "./sets/plumbing";
import { buildRo } from "./sets/ro";
import { buildWiring } from "./sets/wiring";

const { lerp } = THREE.MathUtils;
type Piece = SetPiece & { dispose?: () => void };
interface Entry {
  name: SetName | "hero";
  piece: Piece;
}

/** Centre of the lit area at each film position. It holds still during a chapter, so shadows stay steady. */
const anchors: [number, number][] = [
  [0, 2.6], [1, STATIONS.wiring[0]], [2, STATIONS.wiring[0]], [3, STATIONS.lighting[0]], [4, STATIONS.lighting[0]],
  [5, STATIONS.plumbing[0]], [6, STATIONS.plumbing[0]], [7, STATIONS.ro[0]], [8, STATIONS.ro[0]],
];

/** Owns every GPU resource of the film: rooms, lights, materials. Built in steps so the page stays responsive. */
export class World {
  readonly uniforms = createStageUniforms();
  private readonly root = new THREE.Group();
  private readonly materials: Materials;
  private readonly environment: THREE.WebGLRenderTarget;
  private readonly backdrop: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
  private readonly sun = new THREE.DirectionalLight("#fff3e8", 2.1);
  private readonly fill = new THREE.DirectionalLight("#d5e5e5", 0.5);
  private readonly lamp = new THREE.PointLight("#ffcfae", 0, 11, 1.7);
  private readonly spot: THREE.SpotLight | null = null;
  private readonly sets: Entry[] = [];
  private walls: THREE.Group | null = null;
  private lampFinal = new THREE.Vector3();
  /** Sets uploaded to the GPU so far. One per frame, before anything is shown. */
  private warmed = 0;
  private lastFilm = -1;
  private still = 0;

  constructor(
    private readonly gl: THREE.WebGLRenderer,
    private readonly scene: THREE.Scene,
    private readonly quality: Quality,
    private readonly only?: SetName,
  ) {
    // Reading shader logs forces each compile to finish on the main thread, so only do it in development.
    gl.debug.checkShaderErrors = process.env.NODE_ENV !== "production";
    gl.transmissionResolutionScale = 0.6;
    gl.shadowMap.enabled = true;
    gl.shadowMap.type = THREE.PCFShadowMap;
    gl.shadowMap.autoUpdate = false;
    this.materials = createMaterials(this.uniforms);
    this.environment = createStudioEnvironment(gl);
    scene.environment = this.environment.texture;

    this.backdrop = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), createBackdropMaterial(this.uniforms));
    this.backdrop.frustumCulled = false;
    this.backdrop.renderOrder = -10;

    const { sun } = this;
    sun.castShadow = true;
    sun.shadow.mapSize.setScalar(quality.shadowMap);
    sun.shadow.radius = quality.tier === "high" ? 7 : 4;
    sun.shadow.bias = -0.0004;
    sun.shadow.normalBias = 0.025;
    Object.assign(sun.shadow.camera, { left: -5.2, right: 5.2, top: 5.2, bottom: -5.2, near: 1, far: 22 });
    this.root.add(this.backdrop, sun, sun.target, this.fill, this.fill.target, this.lamp);
    if (quality.bulbShadow) {
      const spot = new THREE.SpotLight("#ffcfae", 0, 12, 1.2, 0.9, 1.5);
      spot.castShadow = true;
      spot.shadow.mapSize.setScalar(1024);
      spot.shadow.radius = 6;
      spot.shadow.bias = -0.0006;
      spot.shadow.normalBias = 0.03;
      spot.shadow.camera.near = 0.45;
      this.root.add(spot, spot.target);
      this.spot = spot;
    }
    scene.add(this.root);
  }

  /** Building steps. Run them one at a time with a pause between. */
  steps(): (() => void)[] {
    const { quality, materials, uniforms } = this;
    const add = (name: Entry["name"], create: () => Piece) => () => {
      const piece = create();
      this.sets.push({ name, piece });
      this.root.add(piece.group);
    };
    const all: Record<Entry["name"], () => void> = {
      hero: add("hero", () => buildHero(quality, materials, uniforms)),
      wiring: add("wiring", () => buildWiring(quality, materials)),
      lighting: add("lighting", () => {
        const set = buildLighting(quality, materials);
        this.lampFinal = set.lamp;
        return set;
      }),
      plumbing: add("plumbing", () => buildPlumbing(quality, materials, uniforms)),
      ro: add("ro", () => buildRo(quality, materials, uniforms)),
    };
    const walls = () => {
      this.walls = buildWalls(materials);
      this.root.add(this.walls);
    };
    if (!this.only) return [all.hero, walls, all.wiring, all.lighting, all.plumbing, all.ro];
    return this.only === "wiring" ? [walls, all.hero, all.wiring] : [walls, all[this.only]];
  }

  get warm(): boolean {
    return this.warmed > this.sets.length;
  }

  /** Returns true while something other than ambient water is moving. */
  update(film: number, time: number): boolean {
    const moving = Math.abs(film - this.lastFilm) > 0.0002;
    this.lastFilm = film;
    this.still = moving ? 0 : this.still + 1;

    this.sets.forEach(({ name, piece }, i) => {
      const warming = this.warmed === i;
      const visible = warming || (film >= piece.range[0] && film <= piece.range[1]);
      piece.group.visible = visible;
      if (!visible) return;
      piece.update(name === "hero" ? 0 : chapterProgress(name, film), time, film);
      if (warming) piece.group.traverse((object) => { object.visible = true; object.frustumCulled = false; });
      else if (this.warmed === i + 1) piece.group.traverse((object) => { object.frustumCulled = !(object instanceof THREE.InstancedMesh); });
    });
    if (!this.warm) this.warmed++;

    let x = anchors[0]![1];
    for (let i = 0; i < anchors.length - 1; i++) {
      const [a, ax] = anchors[i]!;
      const [b, bx] = anchors[i + 1]!;
      if (film >= a) x = lerp(ax, bx, THREE.MathUtils.smootherstep(film, a, b));
    }
    const day = daylightAt(film);
    const on = lampAt(film) * (1 - THREE.MathUtils.smoothstep(film, 4.1, 4.75));
    const y = lerp(1.2, 3.1, THREE.MathUtils.smoothstep(film, 0, 0.8));
    const z = lerp(0.2, WALL + 0.6, THREE.MathUtils.smoothstep(film, 0, 0.8));
    // Over the opening the sun sits to the right, so the loop does not shade its own cable.
    this.sun.position.set(x + lerp(2.6, -3.6, THREE.MathUtils.smoothstep(film, 0.1, 0.9)), y + 5.6, z + 7.6);
    this.sun.target.position.set(x, y, z);
    this.sun.intensity = 2.1 * day * day;
    this.fill.position.set(x + 6, y + 1, z + 6);
    this.fill.target.position.set(x, y, z);
    this.fill.intensity = 0.5 * day;
    this.scene.environmentIntensity = 0.72 * lerp(0.42, 1, (day - 0.44) / 0.56);
    this.lamp.position.copy(this.lampFinal);
    this.lamp.intensity = on * (this.spot ? 9 : 15);
    if (this.spot) {
      this.spot.position.copy(this.lampFinal);
      this.spot.target.position.copy(this.lampFinal).add(new THREE.Vector3(0.5, -1.5, -1.35));
      this.spot.intensity = on * 26;
      this.spot.shadow.autoUpdate = film > 2.9 && film < 4.8;
    }
    this.uniforms.uLight.value = waterRoomAt(film);
    this.uniforms.uAir.value = lerp(0.36, 1, (day - 0.44) / 0.56);
    this.uniforms.uTime.value = time;
    // Shadows are redrawn only while parts or the light move.
    this.gl.shadowMap.needsUpdate = this.still < 3 || !this.warm;
    return moving;
  }

  dispose() {
    this.scene.environment = null;
    this.scene.remove(this.root);
    disposeSet(this.root);
    this.sets.forEach(({ piece }) => piece.dispose?.());
    this.backdrop.material.dispose();
    this.materials.dispose();
    this.environment.dispose();
    this.sun.dispose();
    this.spot?.dispose();
  }
}
