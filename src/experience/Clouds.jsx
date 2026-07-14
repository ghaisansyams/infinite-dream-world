import { useMemo } from 'react'
import { Billboard } from '@react-three/drei'
import { Color, DoubleSide } from 'three'
import { mulberry32, SCENE_Z } from './util'

// Self-contained soft cloud billboards. Each "cloud" is a small cluster of
// camera-facing planes whose alpha is a noisy radial falloff computed in the
// shader — no texture, so it renders reliably everywhere.
const vertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`
const fragment = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform vec3 uColor;
  uniform float uOpacity;
  uniform float uSeed;
  float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5); }
  float noise(vec2 p){
    vec2 i = floor(p), f = fract(p);
    float a = hash(i), b = hash(i+vec2(1,0)), c = hash(i+vec2(0,1)), d = hash(i+vec2(1,1));
    vec2 u = f*f*(3.0-2.0*f);
    return mix(mix(a,b,u.x), mix(c,d,u.x), u.y);
  }
  void main() {
    vec2 c = vUv - 0.5;
    float d = length(c) * 2.0;
    float n = noise(vUv * 3.5 + uSeed) * 0.35 + noise(vUv * 8.0 - uSeed) * 0.15;
    float a = smoothstep(1.0, 0.2, d + n);
    gl_FragColor = vec4(uColor, a * uOpacity);
  }
`

function CloudPuff({ position, scale = 1, opacity = 0.5, seed = 0, color }) {
  const rng = useMemo(() => mulberry32(seed + 1), [seed])
  const planes = useMemo(
    () =>
      Array.from({ length: 4 }).map(() => ({
        x: (rng() - 0.5) * 1.4 * scale,
        y: (rng() - 0.5) * 0.5 * scale,
        s: (0.6 + rng() * 0.8) * scale,
        seed: rng() * 10,
      })),
    [rng, scale]
  )
  const col = useMemo(() => new Color(color), [color])

  return (
    <Billboard position={position}>
      {planes.map((p, i) => (
        <mesh key={i} position={[p.x, p.y, i * 0.01]} scale={p.s}>
          <planeGeometry args={[10, 6]} />
          <shaderMaterial
            vertexShader={vertex}
            fragmentShader={fragment}
            uniforms={{
              uColor: { value: col },
              uOpacity: { value: opacity },
              uSeed: { value: p.seed },
            }}
            transparent
            depthWrite={false}
            side={DoubleSide}
            toneMapped={false}
          />
        </mesh>
      ))}
    </Billboard>
  )
}

export default function CloudField() {
  const puffs = useMemo(() => {
    const rng = mulberry32(4242)
    const arr = []
    const zones = [
      { z: SCENE_Z[0], n: 8, y: -8, spread: 70, sc: 3.0, op: 0.5 },
      { z: SCENE_Z[1], n: 6, y: -12, spread: 80, sc: 3.2, op: 0.42 },
      { z: SCENE_Z[2], n: 5, y: -14, spread: 70, sc: 2.8, op: 0.4 },
      { z: SCENE_Z[4], n: 5, y: -8, spread: 65, sc: 2.6, op: 0.4 },
      { z: SCENE_Z[6], n: 4, y: 6, spread: 70, sc: 3.0, op: 0.32 },
      { z: SCENE_Z[9], n: 4, y: -2, spread: 60, sc: 2.6, op: 0.4 },
    ]
    zones.forEach((zn, zi) => {
      for (let i = 0; i < zn.n; i++) {
        arr.push({
          key: `cl-${zi}-${i}`,
          position: [(rng() - 0.5) * zn.spread, zn.y + (rng() - 0.5) * 8, zn.z + (rng() - 0.5) * 40],
          scale: zn.sc * (0.7 + rng() * 0.7),
          opacity: zn.op,
          seed: Math.floor(rng() * 1e5),
          color: '#f4f8ff',
        })
      }
    })
    return arr
  }, [])

  return (
    <group>
      {puffs.map((p) => (
        <CloudPuff key={p.key} position={p.position} scale={p.scale} opacity={p.opacity} seed={p.seed} color={p.color} />
      ))}
    </group>
  )
}
