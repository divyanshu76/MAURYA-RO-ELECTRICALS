import * as THREE from "three";

/** Uniforms shared by the backdrop and the water, so the water always melts into the backdrop. */
export function createStageUniforms() {
  return {
    uDarkTop: { value: new THREE.Color("#667676") },
    uDarkBottom: { value: new THREE.Color("#465354") },
    uGlow: { value: new THREE.Color("#8a9b9b") },
    uLightTop: { value: new THREE.Color("#bdd7d8") },
    uLightBottom: { value: new THREE.Color("#e6f0f0") },
    /** Clip-space height of the line where the dark chapters end and the water chapters begin. */
    uEdge: { value: -2 },
    uFocus: { value: new THREE.Vector2(0.44, 0) },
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
  uniform float uEdge, uAspect;
  uniform vec2 uFocus;
  vec3 stageBackdrop(vec2 ndc) {
    float h = smoothstep(-1.0, 1.0, ndc.y);
    vec3 dark = mix(uDarkBottom, uDarkTop, h);
    vec2 d = (ndc - uFocus) * vec2(uAspect, 1.0);
    dark = mix(dark, uGlow, 0.5 * exp(-dot(d, d) * 1.5));
    vec3 light = mix(uLightBottom, uLightTop, h);
    return mix(light, dark, smoothstep(uEdge - 0.34, uEdge + 0.04, ndc.y));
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

export function createCopper() {
  // Measured copper reflectance, warmed slightly by a thin aged layer.
  return new THREE.MeshPhysicalMaterial({
    color: "#e9ab8b", metalness: 1, roughness: 0.27, envMapIntensity: 1.05,
    clearcoat: 0.25, clearcoatRoughness: 0.35,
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

/** Water moving along a pipe: soft bands travel with time and with scroll. */
export function createFlowMaterial(flow: { value: number }) {
  return new THREE.ShaderMaterial({
    uniforms: { uFlow: flow, uA: { value: new THREE.Color("#6fb4be") }, uB: { value: new THREE.Color("#d8eef0") } },
    toneMapped: false,
    vertexShader: `varying float vAlong; varying vec3 vN; void main() { vAlong = position.x - position.y; vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `varying float vAlong; varying vec3 vN; uniform float uFlow; uniform vec3 uA, uB;
      void main() {
        float band = smoothstep(-0.4, 1.0, sin(vAlong * 7.0 - uFlow * 5.0 + vN.y * 0.9));
        vec3 color = mix(uA, uB, band * 0.5 + 0.3 * smoothstep(0.2, 1.0, vN.y));
        gl_FragColor = vec4(color, 1.0);
        #include <colorspace_fragment>
      }`,
  });
}
