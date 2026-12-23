import * as THREE from "three";

/** Uniforms shared by the backdrop, walls and water, so every surface melts into the same air. */
export function createStageUniforms() {
  return {
    uDarkTop: { value: new THREE.Color("#667676") },
    uDarkBottom: { value: new THREE.Color("#465354") },
    uGlow: { value: new THREE.Color("#8a9b9b") },
    uLightTop: { value: new THREE.Color("#c3d9da") },
    uLightBottom: { value: new THREE.Color("#a9c3c5") },
    /** 0 in the electrical rooms, 1 in the tiled water rooms. */
    uLight: { value: 0 },
    /** Overall brightness of the air, lowered before the lamp is switched on. */
    uAir: { value: 1 },
    uFocus: { value: new THREE.Vector2(0.44, 0) },
    uCentre: { value: new THREE.Vector3() },
    uAspect: { value: 1.6 },
    uTime: { value: 0 },
    uAmp: { value: 0.5 },
    uSpread: { value: 0 },
    /** Radius at which the pool has fully dissolved into the backdrop. */
    uReach: { value: 4.6 },
  };
}
export type StageUniforms = ReturnType<typeof createStageUniforms>;

const backdropGlsl = /* glsl */ `
  uniform vec3 uDarkTop, uDarkBottom, uGlow, uLightTop, uLightBottom;
  uniform float uLight, uAir, uAspect;
  uniform vec2 uFocus;
  vec3 stageBackdrop(vec2 ndc) {
    float h = smoothstep(-1.0, 1.0, ndc.y);
    vec3 dark = mix(uDarkBottom, uDarkTop, h);
    vec2 d = (ndc - uFocus) * vec2(uAspect, 1.0);
    dark = mix(dark, uGlow, 0.5 * exp(-dot(d, d) * 1.5));
    return mix(dark, mix(uLightBottom, uLightTop, h), uLight) * uAir;
  }`;

export function createBackdropMaterial(uniforms: StageUniforms) {
  return new THREE.ShaderMaterial({
    uniforms,
    depthWrite: false,
    depthTest: false,
    toneMapped: false,
    vertexShader: `varying vec2 vNdc; void main() { vNdc = position.xy; gl_Position = vec4(position.xy, 1.0, 1.0); }`,
    fragmentShader: `varying vec2 vNdc; ${backdropGlsl}
      void main() { gl_FragColor = vec4(stageBackdrop(vNdc), 1.0);
      #include <colorspace_fragment>
      }`,
  });
}

/**
 * Aerial perspective for walls, ceiling and worktops: away from the subject they dissolve into the
 * backdrop, so rooms never show a hard end. `start` is where the building begins along x.
 */
function dissolve<T extends THREE.Material>(material: T, uniforms: StageUniforms, start = 6.4): T {
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vAir; varying vec4 vAirClip;")
      .replace("#include <project_vertex>", "#include <project_vertex>\nvAir = (modelMatrix * vec4(transformed, 1.0)).xyz; vAirClip = gl_Position;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\nvarying vec3 vAir; varying vec4 vAirClip; uniform vec3 uCentre;\n${backdropGlsl}`)
      .replace("#include <colorspace_fragment>", `
        vec2 away = (vAir.xy - uCentre.xy) * vec2(0.8, 1.0);
        float air = smoothstep(3.2, 10.5, length(away)) * 0.9;
        air = max(air, 1.0 - smoothstep(${start.toFixed(1)}, ${(start + 3).toFixed(1)}, vAir.x));
        gl_FragColor.rgb = mix(gl_FragColor.rgb, stageBackdrop(vAirClip.xy / vAirClip.w), air);
        #include <colorspace_fragment>`);
  };
  material.customProgramCacheKey = () => `dissolve-${start}`;
  return material;
}

/** Clear shallow water: displaced rings, analytic normals, Fresnel sky reflection, soft light through crests. */
export function createWaterMaterial(uniforms: StageUniforms) {
  return new THREE.ShaderMaterial({
    uniforms: { ...uniforms, uAqua: { value: new THREE.Color("#79b9c2") }, uSky: { value: new THREE.Color("#eef7f7") } },
    toneMapped: false,
    vertexShader: /* glsl */ `
      uniform float uTime, uAmp, uSpread;
      varying vec2 vLocal; varying vec3 vWorld; varying vec4 vClip; varying float vHeight;
      void main() {
        vLocal = position.xy;
        float d = length(vLocal);
        float reach = exp(-d * mix(0.85, 0.34, uSpread));
        vHeight = sin(d * 7.0 - uTime * 2.1) * uAmp * reach * smoothstep(0.0, 0.3, d);
        vec4 world = modelMatrix * vec4(position.xy, vHeight * 0.085, 1.0);
        vWorld = world.xyz;
        vClip = projectionMatrix * viewMatrix * world;
        gl_Position = vClip;
      }`,
    fragmentShader: /* glsl */ `
      ${backdropGlsl}
      uniform float uTime, uAmp, uSpread, uReach;
      uniform vec3 uAqua, uSky;
      varying vec2 vLocal; varying vec3 vWorld; varying vec4 vClip; varying float vHeight;
      void main() {
        vec3 bg = stageBackdrop(vClip.xy / vClip.w);
        float d = length(vLocal);
        float reach = exp(-d * mix(0.85, 0.34, uSpread));
        vec2 dir = vLocal / max(d, 0.001);
        float slope = cos(d * 7.0 - uTime * 2.1) * uAmp * reach * smoothstep(0.0, 0.3, d);
        slope += 0.35 * cos(d * 12.5 - uTime * 3.0) * uAmp * reach * reach * smoothstep(0.0, 0.4, d);
        vec2 drift = 0.03 * vec2(sin(vLocal.y * 2.3 + uTime * 0.6) + 0.5 * sin(vLocal.x * 4.1 - uTime * 0.9),
                                 cos(vLocal.x * 2.1 - uTime * 0.5) + 0.5 * cos(vLocal.y * 3.7 + uTime * 0.8));
        vec2 g = dir * slope * 0.62 + drift;
        // Local x,y map to world x,-z because the plane is rotated flat.
        vec3 n = normalize(vec3(-g.x, 1.0, g.y));
        vec3 view = normalize(cameraPosition - vWorld);
        float fresnel = 0.02 + 0.98 * pow(1.0 - clamp(dot(n, view), 0.0, 1.0), 5.0);
        vec3 r = reflect(-view, n);
        float softbox = smoothstep(0.1, 0.95, dot(normalize(r), normalize(vec3(-0.25, 0.75, -0.6))));
        vec3 sky = mix(bg * 0.9, uSky, 0.25 + 0.75 * softbox);
        vec3 body = mix(bg, uAqua, 0.5);
        float through = dot(n, normalize(vec3(-0.45, 0.72, 0.4))) - 0.72;
        body *= 1.0 + through * 1.25;
        vec3 color = mix(body, sky, clamp(fresnel * 0.9 + softbox * 0.1, 0.0, 0.7));
        color += uSky * pow(clamp(dot(r, normalize(vec3(-0.4, 0.8, -0.35))), 0.0, 1.0), 90.0) * 0.22;
        gl_FragColor = vec4(mix(color, bg, smoothstep(uReach * 0.3, uReach, d)), 1.0);
        #include <colorspace_fragment>
      }`,
  });
}

export function createDropletMaterial(refraction: boolean) {
  const material = refraction
    ? new THREE.MeshPhysicalMaterial({
        color: "#ffffff", transmission: 1, ior: 1.33, thickness: 0.85, roughness: 0.015,
        attenuationColor: "#a5dbe0", attenuationDistance: 2.6, envMapIntensity: 0.95, specularIntensity: 1,
      })
    : new THREE.MeshPhysicalMaterial({
        color: "#7fbfc7", transparent: true, opacity: 0.34, roughness: 0.02, envMapIntensity: 1.2, depthWrite: false,
      });
  material.onBeforeCompile = (shader) => {
    // A lit drop focuses light onto its far side: bright lower crescent, thin darker shoulder.
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <opaque_fragment>",
      `float facing = clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0);
      float rim = pow(1.0 - facing, 3.5);
      float crescent = smoothstep(0.1, 0.95, dot(normal.xy, normalize(vec2(0.4, -0.92)))) * smoothstep(1.0, 0.5, facing);
      outgoingLight = mix(outgoingLight, outgoingLight * vec3(0.5, 0.72, 0.75), smoothstep(0.55, 0.12, facing) * 0.5);
      outgoingLight = mix(outgoingLight, vec3(0.42, 0.68, 0.71), 0.3);
      outgoingLight += vec3(0.78, 0.93, 0.94) * (0.45 * crescent + 0.2 * rim);
      ${refraction ? "" : "diffuseColor.a = clamp(0.42 + 0.45 * (1.0 - facing) + 0.4 * crescent, 0.0, 0.94);"}
      #include <opaque_fragment>`,
    );
  };
  return material;
}

/** Water in a clear pipe. It fills from the inlet as `front` goes from 0 to 1, then keeps moving. */
export function createFlowMaterial(uniforms: StageUniforms, length: number, speed = 1) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: uniforms.uTime, uFront: { value: 0 }, uLength: { value: length }, uSpeed: { value: speed },
      uA: { value: new THREE.Color("#5fa9b5") }, uB: { value: new THREE.Color("#dff2f4") },
    },
    toneMapped: false,
    transparent: true,
    vertexShader: `varying vec2 vUv; varying vec3 vN; varying vec3 vV;
      void main() { vUv = uv; vec4 view = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-view.xyz); gl_Position = projectionMatrix * view; }`,
    fragmentShader: `varying vec2 vUv; varying vec3 vN; varying vec3 vV; uniform float uTime, uFront, uLength, uSpeed; uniform vec3 uA, uB;
      void main() {
        float along = vUv.x * uLength;
        float edge = uFront * (uLength + 0.12) - along;
        if (edge < 0.03 * sin(vUv.y * 12.566 + uTime * 5.0)) discard;
        float t = uTime * uSpeed;
        float swirl = sin(along * 5.0 - t * 5.5 + sin(vUv.y * 6.283 + along * 1.7) * 1.4);
        float fine = sin(along * 13.0 - t * 9.0 + cos(vUv.y * 12.566 - along * 3.0) * 1.2);
        float facing = clamp(dot(vN, vV), 0.0, 1.0);
        vec3 color = mix(uA, uB, 0.22 + 0.22 * smoothstep(-0.2, 1.0, swirl) + 0.12 * smoothstep(0.3, 1.0, fine));
        color = mix(color, uB, 0.55 * pow(1.0 - facing, 2.0) + 0.45 * smoothstep(0.1, 0.0, edge));
        gl_FragColor = vec4(color, 0.86);
        #include <colorspace_fragment>
      }`,
  });
}

const canvas = (size: number) => {
  const element = document.createElement("canvas");
  element.width = element.height = size;
  return [element, element.getContext("2d")!] as const;
};

/** Fine trowelled plaster, as a height map. */
function plasterTexture(): THREE.CanvasTexture {
  const [element, context] = canvas(256);
  const image = context.createImageData(256, 256);
  // Tiled value noise in three octaves, from a fixed seed so every visit looks the same.
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const octaves = [16, 48, 128].map((cells) => ({ cells, grid: Array.from({ length: cells * cells }, random) }));
  for (let y = 0; y < 256; y++) {
    for (let x = 0; x < 256; x++) {
      let value = 0;
      octaves.forEach(({ cells, grid }, i) => {
        const fx = (x / 256) * cells;
        const fy = (y / 256) * cells;
        const at = (a: number, b: number) => grid[(a % cells) + (b % cells) * cells]!;
        const ix = Math.floor(fx);
        const iy = Math.floor(fy);
        const u = THREE.MathUtils.smoothstep(fx - ix, 0, 1);
        const w = THREE.MathUtils.smoothstep(fy - iy, 0, 1);
        const top = THREE.MathUtils.lerp(at(ix, iy), at(ix + 1, iy), u);
        const low = THREE.MathUtils.lerp(at(ix, iy + 1), at(ix + 1, iy + 1), u);
        value += THREE.MathUtils.lerp(top, low, w) * [0.55, 0.3, 0.15][i]!;
      });
      image.data.set([value * 255, value * 255, value * 255, 255], (x + y * 256) * 4);
    }
  }
  context.putImageData(image, 0, 0);
  const texture = new THREE.CanvasTexture(element);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

/** Glazed wall tiles in a brick bond: colour with grout, and a height map for the pillowed edges. */
function tileTextures(): { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  const size = 512;
  const [colour, c] = canvas(size);
  const [height, h] = canvas(size);
  c.fillStyle = "#d9e2e2";
  c.fillRect(0, 0, size, size);
  h.fillStyle = "#000";
  h.fillRect(0, 0, size, size);
  const w = size / 2;
  const t = size / 4;
  const tints = ["#b4cfd1", "#b9d3d5", "#b0cccf", "#bdd7d8", "#b6d0d3"];
  for (let row = 0; row < 4; row++) {
    for (let column = -1; column < 3; column++) {
      const x = column * w + (row % 2) * (w / 2);
      const y = row * t;
      const wrapped = (column + 2) % 2;
      c.fillStyle = tints[(row * 2 + wrapped * 3) % tints.length]!;
      c.fillRect(x + 2, y + 2, w - 4, t - 4);
      for (let i = 0; i < 6; i++) {
        const level = 120 + i * 27;
        h.fillStyle = `rgb(${level},${level},${level})`;
        h.fillRect(x + 2 + i, y + 2 + i, w - 4 - i * 2, t - 4 - i * 2);
      }
    }
  }
  const make = (element: HTMLCanvasElement) => {
    const texture = new THREE.CanvasTexture(element);
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.anisotropy = 8;
    return texture;
  };
  const map = make(colour);
  map.colorSpace = THREE.SRGBColorSpace;
  return { map, bump: make(height) };
}

/** Rounded soft shadow, stretched behind each wall-mounted part. */
function contactTexture(): THREE.CanvasTexture {
  const [element, context] = canvas(128);
  context.fillStyle = "#000";
  context.fillRect(0, 0, 128, 128);
  context.filter = "blur(9px)";
  context.fillStyle = "#fff";
  context.beginPath();
  context.roundRect(24, 24, 80, 80, 14);
  context.fill();
  const texture = new THREE.CanvasTexture(element);
  return texture;
}

/** Clear plastic and glass: nearly invisible face on, brighter and denser at the edges, as real walls are. */
function clearMaterial(color: string, base: number, edge: number) {
  const material = new THREE.MeshPhysicalMaterial({
    color, transparent: true, opacity: 1, roughness: 0.05, envMapIntensity: 1.3, depthWrite: false, side: THREE.DoubleSide,
  });
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <opaque_fragment>",
      `float faceOn = abs(dot(normal, normalize(vViewPosition)));
      float shine = clamp(dot(totalSpecular, vec3(0.45)), 0.0, 1.0);
      diffuseColor.a = clamp(${base.toFixed(3)} + ${edge.toFixed(3)} * pow(1.0 - faceOn, 2.6) + shine * 0.55, 0.0, 0.95);
      #include <opaque_fragment>`,
    );
  };
  material.customProgramCacheKey = () => `clear-${base}-${edge}`;
  return material;
}

/** Every material in the film. Sets share them, so each shader is compiled once. */
export function createMaterials(uniforms: StageUniforms) {
  const plaster = plasterTexture();
  const tiles = tileTextures();
  const contact = contactTexture();
  const physical = (options: THREE.MeshPhysicalMaterialParameters) => new THREE.MeshPhysicalMaterial(options);
  const standard = (options: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial(options);
  /** Moulded plastic: a matte body under a thin, slightly soft gloss. */
  const plastic = (color: string, roughness = 0.42, clearcoat = 0.4) =>
    physical({ color, roughness, clearcoat, clearcoatRoughness: 0.28, envMapIntensity: 0.85 });
  const library = {
    white: plastic("#eef2f1"),
    ivory: plastic("#e6dedc", 0.46, 0.35),
    grey: plastic("#8c9c9c"),
    slate: plastic("#5d6b6b", 0.4, 0.5),
    deep: plastic("#333f40", 0.42, 0.45),
    blush: plastic("#eeb9b7", 0.45, 0.35),
    mist: plastic("#9fc4c8", 0.4, 0.5),
    live: plastic("#a8504b", 0.5, 0.25),
    neutral: plastic("#2b3536", 0.5, 0.25),
    earth: plastic("#6f9478", 0.5, 0.25),
    ceramic: physical({ color: "#f5f4f1", roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.08 }),
    clay: standard({ color: "#e9bdb9", roughness: 0.82, bumpMap: plaster, bumpScale: 0.6 }),
    rubber: standard({ color: "#1d2526", roughness: 0.78 }),
    // Measured copper reflectance, softened by a thin aged layer.
    copper: physical({ color: "#dba083", metalness: 1, roughness: 0.34, clearcoat: 0.15, clearcoatRoughness: 0.4 }),
    brass: standard({ color: "#c9b892", metalness: 1, roughness: 0.38 }),
    steel: standard({ color: "#aeb9ba", metalness: 1, roughness: 0.4 }),
    chrome: standard({ color: "#dfe7e8", metalness: 1, roughness: 0.1 }),
    sediment: standard({ color: "#eae3df", roughness: 0.92 }),
    carbon: standard({ color: "#394447", roughness: 0.88 }),
    glass: clearMaterial("#f4fafa", 0.03, 0.55),
    clear: clearMaterial("#dceced", 0.1, 0.55),
    tank: clearMaterial("#a9cdd3", 0.2, 0.5),
    water: clearMaterial("#86c4cd", 0.38, 0.3),
    neon: new THREE.MeshBasicMaterial({ color: "#5b3a36", toneMapped: false }),
    ready: new THREE.MeshBasicMaterial({ color: "#3d4d4d", toneMapped: false }),
    shade: new THREE.MeshBasicMaterial({ color: "#1b2627", alphaMap: contact, transparent: true, opacity: 0.5, depthWrite: false }),
    plaster: dissolve(standard({ color: "#6d7c7c", roughness: 0.94, bumpMap: plaster, bumpScale: 1.1, envMapIntensity: 0.75 }), uniforms),
    ceiling: dissolve(standard({ color: "#a7b1b0", roughness: 0.96, envMapIntensity: 0.7 }), uniforms),
    tile: dissolve(physical({ map: tiles.map, bumpMap: tiles.bump, bumpScale: 1.6, roughness: 0.3, clearcoat: 0.5, clearcoatRoughness: 0.12, envMapIntensity: 0.7 }), uniforms),
    stone: dissolve(physical({ color: "#d3c8c7", roughness: 0.36, clearcoat: 0.35, clearcoatRoughness: 0.2, bumpMap: plaster, bumpScale: 0.12 }), uniforms),
    joinery: dissolve(standard({ color: "#56656a", roughness: 0.62 }), uniforms),
  };
  const textures = [plaster, tiles.map, tiles.bump, contact];
  return Object.assign(library, {
    dispose() {
      Object.values(library).forEach((material) => {
        if (material instanceof THREE.Material) material.dispose();
      });
      textures.forEach((texture) => texture.dispose());
    },
  });
}
export type Materials = ReturnType<typeof createMaterials>;
export type MaterialName = Exclude<keyof Materials, "dispose">;
