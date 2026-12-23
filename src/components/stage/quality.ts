export interface Quality {
  tier: "high" | "low";
  strands: number;
  strandSegments: number;
  strandSides: number;
  lathe: number;
  waterRings: number;
  maxDpr: number;
  /** Real screen-space refraction for the droplet. The low tier uses a cheaper clear material. */
  refraction: boolean;
}

export const HIGH: Quality = { tier: "high", strands: 12, strandSegments: 460, strandSides: 8, lathe: 72, waterRings: 110, maxDpr: 1.5, refraction: true };
export const LOW: Quality = { tier: "low", strands: 9, strandSegments: 240, strandSides: 6, lathe: 36, waterRings: 56, maxDpr: 1.35, refraction: false };

export function pickQuality(): Quality {
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 4;
  const phone = window.matchMedia("(max-width: 1023px), (pointer: coarse)").matches;
  return phone || memory < 4 || navigator.hardwareConcurrency < 4 ? LOW : HIGH;
}

/** False on missing or software-only WebGL, where still images look better and cost nothing. */
export function canRender3D(): boolean {
  try {
    const gl = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: true });
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return gl !== null;
  } catch {
    return false;
  }
}
