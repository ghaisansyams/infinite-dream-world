// Deterministic pseudo-random so the world layout is stable across reloads.
export function mulberry32(seed) {
  let a = seed >>> 0
  return function () {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// Anchor Z position for each of the ten scenes (matches the camera path).
export const SCENE_Z = [-20, -78, -128, -176, -224, -272, -320, -366, -410, -460]

export const lerp = (a, b, t) => a + (b - a) * t
export const clamp = (x, lo, hi) => Math.min(Math.max(x, lo), hi)
