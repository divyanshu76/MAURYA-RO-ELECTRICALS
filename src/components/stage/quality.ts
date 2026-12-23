export interface Quality {
  tier: "high" | "balanced" | "low";
  /** Sides of a turned part. Everything round in the film scales from this. */
  round: number;
  /** Steps along each unit of a swept cable or pipe. */
  sweep: number;
  waterRings: number;
  maxDpr: number;
  shadowMap: number;
  /** The bulb throws its own shadows. */
  bulbShadow: boolean;
  /** Real screen-space refraction for the droplet. Other tiers use a cheaper clear material. */
  refraction: boolean;
  antialias: boolean;
  /** Seconds without input after which drawing stops, to save battery. */
  restAfter: number;
}

const HIGH: Quality = {
  tier: "high", round: 48, sweep: 26, waterRings: 110, maxDpr: 1.5, shadowMap: 2048,
  bulbShadow: true, refraction: true, antialias: true, restAfter: Infinity,
};
const BALANCED: Quality = {
  tier: "balanced", round: 32, sweep: 18, waterRings: 72, maxDpr: 1.4, shadowMap: 1536,
  bulbShadow: false, refraction: false, antialias: true, restAfter: 40,
};
const LOW: Quality = {
  tier: "low", round: 22, sweep: 12, waterRings: 48, maxDpr: 1.35, shadowMap: 1024,
  bulbShadow: false, refraction: false, antialias: true, restAfter: 20,
};
export const QUALITY = { high: HIGH, balanced: BALANCED, low: LOW };

export function pickQuality(): Quality {
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 4;
  const cores = navigator.hardwareConcurrency || 4;
  if (window.matchMedia("(max-width: 767px)").matches || memory < 4 || cores < 4) return LOW;
  if (window.matchMedia("(max-width: 1023px), (pointer: coarse)").matches || cores < 6) return BALANCED;
  return HIGH;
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
