import { Color } from 'three'

// ─────────────────────────────────────────────────────────────
// The ten moods of the journey. The sky shader, lights and fog
// interpolate continuously between these stops as the user scrolls,
// so the world moves through a full day → night → dawn cycle
// without ever "loading" a new scene.
// ─────────────────────────────────────────────────────────────

export const SCENES = [
  { id: 1, numeral: 'I', title: 'Above the Clouds' },
  { id: 2, numeral: 'II', title: 'The Floating Isles' },
  { id: 3, numeral: 'III', title: 'Ancient Ruins' },
  { id: 4, numeral: 'IV', title: 'Crystal Valley' },
  { id: 5, numeral: 'V', title: 'Waterfall Kingdom' },
  { id: 6, numeral: 'VI', title: 'The Whispering Forest' },
  { id: 7, numeral: 'VII', title: 'Sky Whale Sanctuary' },
  { id: 8, numeral: 'VIII', title: 'Aurora Night' },
  { id: 9, numeral: 'IX', title: 'The Galaxy Portal' },
  { id: 10, numeral: 'X', title: 'Dream' },
]

export const PAGES = SCENES.length

// Each stop: sky gradient (top / mid / horizon), sun tint & position,
// fog color, ambient/hemisphere tints and a global light intensity.
export const STOPS = [
  {
    // I — arrival, bright morning above the clouds
    top: '#5fa8ff', mid: '#bfe0ff', horizon: '#f2f8ff',
    sun: '#fff4d6', sunPos: [0.35, 0.28, -1], sunSize: 0.04, sunIntensity: 1.15,
    fog: '#dfeeff', ambient: '#cfe6ff', hemi: '#ffffff', exposure: 1.15,
  },
  {
    // II — floating isles, clear sky blue
    top: '#3f8ff5', mid: '#9fd0ff', horizon: '#eaf6ff',
    sun: '#fff0cf', sunPos: [0.5, 0.22, -1], sunSize: 0.045, sunIntensity: 1.2,
    fog: '#cfe6ff', ambient: '#bfdcff', hemi: '#f4faff', exposure: 1.12,
  },
  {
    // III — ancient ruins, golden hour warmth
    top: '#5c7bd6', mid: '#f6b784', horizon: '#ffe6b8',
    sun: '#ffd591', sunPos: [0.72, 0.12, -1], sunSize: 0.06, sunIntensity: 1.35,
    fog: '#ffd9ad', ambient: '#ffcf9e', hemi: '#ffe9c9', exposure: 1.1,
  },
  {
    // IV — crystal valley, cyan & lavender
    top: '#6a67c9', mid: '#8fd6df', horizon: '#d8f6f2',
    sun: '#eafcff', sunPos: [-0.3, 0.35, -1], sunSize: 0.04, sunIntensity: 1.1,
    fog: '#bfe9ec', ambient: '#bfe6ec', hemi: '#e3f7ff', exposure: 1.12,
  },
  {
    // V — waterfall kingdom, fresh blue with mist
    top: '#3f86e8', mid: '#8fc7ff', horizon: '#e6f4ff',
    sun: '#fff6de', sunPos: [0.2, 0.34, -1], sunSize: 0.045, sunIntensity: 1.18,
    fog: '#cdebff', ambient: '#c3e3ff', hemi: '#eefaff', exposure: 1.12,
  },
  {
    // VI — magic forest, golden green
    top: '#4f7bc0', mid: '#cbd98a', horizon: '#f3ecc0',
    sun: '#fff0b8', sunPos: [0.55, 0.2, -1], sunSize: 0.05, sunIntensity: 1.25,
    fog: '#d8e0a8', ambient: '#cfe0a0', hemi: '#f2f0c8', exposure: 1.08,
  },
  {
    // VII — sky whale sanctuary, pink sunset
    top: '#7a5bb0', mid: '#ff9bbf', horizon: '#ffd4c0',
    sun: '#ffb59a', sunPos: [-0.55, 0.08, -1], sunSize: 0.07, sunIntensity: 1.2,
    fog: '#ffc2cf', ambient: '#ffbcd0', hemi: '#ffd7d0', exposure: 1.05,
  },
  {
    // VIII — night with aurora, deep purple/blue
    top: '#0c0a2e', mid: '#231a55', horizon: '#3a2f6e',
    sun: '#9fb8ff', sunPos: [-0.4, 0.55, -1], sunSize: 0.02, sunIntensity: 0.5,
    fog: '#1a1442', ambient: '#3a3a7a', hemi: '#5566aa', exposure: 1.0,
  },
  {
    // IX — galaxy portal, near-void with cyan glow
    top: '#070417', mid: '#160c33', horizon: '#2a1552',
    sun: '#8ff0ff', sunPos: [0.0, 0.4, -1], sunSize: 0.015, sunIntensity: 0.45,
    fog: '#0d0824', ambient: '#3a2a66', hemi: '#4a3a88', exposure: 1.05,
  },
  {
    // X — dream ending, soft pink dawn (sun off-centre so it doesn't blow out)
    top: '#8f7fd6', mid: '#ffbcce', horizon: '#ffe2e8',
    sun: '#fff0e0', sunPos: [0.45, 0.32, -1], sunSize: 0.045, sunIntensity: 1.05,
    fog: '#ffdfe6', ambient: '#ffd9e0', hemi: '#fff2ee', exposure: 1.06,
  },
  {
    // X (tail) — serene glowing dawn that holds the ending (not blinding)
    top: '#a9b8ea', mid: '#ffcfe0', horizon: '#ffe4ec',
    sun: '#fff2e8', sunPos: [0.4, 0.4, -1], sunSize: 0.04, sunIntensity: 1.05,
    fog: '#ffe8ee', ambient: '#ffe4ea', hemi: '#fff0f2', exposure: 1.04,
  },
]

// Convert hex arrays to THREE.Color once, cached.
const cache = STOPS.map((s) => ({
  top: new Color(s.top),
  mid: new Color(s.mid),
  horizon: new Color(s.horizon),
  sun: new Color(s.sun),
  fog: new Color(s.fog),
  ambient: new Color(s.ambient),
  hemi: new Color(s.hemi),
}))

// Scratch colors reused every frame to avoid GC churn.
const _top = new Color()
const _mid = new Color()
const _horizon = new Color()
const _sun = new Color()
const _fog = new Color()
const _ambient = new Color()
const _hemi = new Color()

const lerp = (a, b, t) => a + (b - a) * t

/**
 * Sample the full atmosphere at a scroll offset [0,1].
 * Returns references to scratch objects — copy if you need to keep them.
 */
export function sampleAtmosphere(offset) {
  const n = STOPS.length - 1
  const x = Math.max(0, Math.min(1, offset)) * n
  const i = Math.min(Math.floor(x), n - 1)
  const t = x - i
  const a = STOPS[i]
  const b = STOPS[i + 1]
  const ca = cache[i]
  const cb = cache[i + 1]

  _top.copy(ca.top).lerp(cb.top, t)
  _mid.copy(ca.mid).lerp(cb.mid, t)
  _horizon.copy(ca.horizon).lerp(cb.horizon, t)
  _sun.copy(ca.sun).lerp(cb.sun, t)
  _fog.copy(ca.fog).lerp(cb.fog, t)
  _ambient.copy(ca.ambient).lerp(cb.ambient, t)
  _hemi.copy(ca.hemi).lerp(cb.hemi, t)

  return {
    top: _top,
    mid: _mid,
    horizon: _horizon,
    sun: _sun,
    fog: _fog,
    ambient: _ambient,
    hemi: _hemi,
    sunPos: [
      lerp(a.sunPos[0], b.sunPos[0], t),
      lerp(a.sunPos[1], b.sunPos[1], t),
      lerp(a.sunPos[2], b.sunPos[2], t),
    ],
    sunSize: lerp(a.sunSize, b.sunSize, t),
    sunIntensity: lerp(a.sunIntensity, b.sunIntensity, t),
    exposure: lerp(a.exposure, b.exposure, t),
    // convenience 0..1 "night-ness" for stars / aurora fades
    night: smoothBand(offset, 0.66, 0.92),
    aurora: smoothBand(offset, 0.68, 0.86),
    portal: smoothBand(offset, 0.82, 1.0),
  }
}

// A soft 0→1→0 or plateau band useful for fading elements in/out.
function smoothBand(x, start, end) {
  if (x <= start) return 0
  if (x >= end) return 1
  const t = (x - start) / (end - start)
  return t * t * (3 - 2 * t)
}

export { smoothBand }
