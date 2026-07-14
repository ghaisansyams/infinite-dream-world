import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { AdditiveBlending, Color, Object3D } from 'three'
import { mulberry32, SCENE_Z } from './util'

// Custom ambient particles — instanced billboard quads with a soft radial
// alpha computed in the shader (no point sprites, no textures), so they
// render reliably everywhere as gentle glowing motes.
const vertex = /* glsl */ `
  varying vec2 vUv;
  varying float vSeed;
  void main() {
    vUv = uv;
    vec4 world = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
    vSeed = fract(sin(dot(world.xyz, vec3(12.9898, 78.233, 37.719))) * 43758.5453);
    float sz = length(instanceMatrix[0].xyz);
    vec4 mv = modelViewMatrix * world;
    mv.xyz += vec3(position.xy * sz, 0.0);
    gl_Position = projectionMatrix * mv;
  }
`
const fragment = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  varying float vSeed;
  uniform vec3 uColor;
  uniform float uOpacity;
  uniform float uTime;
  void main() {
    float d = length(vUv - 0.5) * 2.0;
    float a = smoothstep(1.0, 0.0, d);
    float tw = 0.55 + 0.45 * sin(uTime * 1.6 + vSeed * 6.2831);
    gl_FragColor = vec4(uColor, a * a * uOpacity * tw);
  }
`

export function Motes({ count = 100, area = [40, 20, 40], center = [0, 0, 0], color = '#ffffff', size = 0.6, speed = 0.15 }) {
  const ref = useRef()
  const dummy = useMemo(() => new Object3D(), [])
  const col = useMemo(() => new Color(color), [color])
  const uniforms = useMemo(() => ({ uColor: { value: col }, uOpacity: { value: 1 }, uTime: { value: 0 } }), [col])

  const data = useMemo(() => {
    const rng = mulberry32(Math.floor(center[0] * 13 + center[2] * 7 + count) + 1)
    return Array.from({ length: count }).map(() => ({
      x: center[0] + (rng() - 0.5) * area[0],
      y: center[1] + (rng() - 0.5) * area[1],
      z: center[2] + (rng() - 0.5) * area[2],
      s: size * (0.5 + rng() * 1.0),
      px: rng() * Math.PI * 2,
      py: rng() * Math.PI * 2,
      amp: 0.6 + rng() * 1.6,
    }))
  }, [count, area, center, size])

  useLayoutEffect(() => {
    if (!ref.current) return
    data.forEach((d, i) => {
      dummy.position.set(d.x, d.y, d.z)
      dummy.scale.setScalar(d.s)
      dummy.updateMatrix()
      ref.current.setMatrixAt(i, dummy.matrix)
    })
    ref.current.instanceMatrix.needsUpdate = true
  }, [data, dummy])

  useFrame((state) => {
    if (!ref.current) return
    const t = state.clock.elapsedTime
    uniforms.uTime.value = t
    for (let i = 0; i < data.length; i++) {
      const d = data[i]
      dummy.position.set(
        d.x + Math.sin(t * speed + d.px) * d.amp,
        d.y + Math.cos(t * speed * 0.8 + d.py) * d.amp,
        d.z + Math.sin(t * speed * 0.6 + d.px) * d.amp
      )
      dummy.scale.setScalar(d.s)
      dummy.updateMatrix()
      ref.current.setMatrixAt(i, dummy.matrix)
    }
    ref.current.instanceMatrix.needsUpdate = true
  })

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]} frustumCulled={false}>
      <planeGeometry args={[1, 1]} />
      <shaderMaterial
        vertexShader={vertex}
        fragmentShader={fragment}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={AdditiveBlending}
        toneMapped={false}
      />
    </instancedMesh>
  )
}

export default function Particles() {
  return (
    <group>
      {/* fine dust drifting through the world */}
      <Motes count={90} area={[80, 40, 90]} center={[0, 0, SCENE_Z[2]]} color="#ffffff" size={0.5} speed={0.1} />
      <Motes count={90} area={[80, 40, 90]} center={[0, 0, SCENE_Z[6]]} color="#fff2e6" size={0.5} speed={0.1} />
      {/* golden pollen in the warm ruins */}
      <Motes count={70} area={[50, 24, 60]} center={[0, 2, SCENE_Z[2]]} color="#ffd9a0" size={0.9} speed={0.14} />
      {/* magic motes in the crystal valley */}
      <Motes count={90} area={[46, 24, 46]} center={[0, 0, SCENE_Z[3]]} color="#a9f0ff" size={0.8} speed={0.2} />
      {/* fireflies in the whispering forest */}
      <Motes count={110} area={[50, 22, 50]} center={[0, -2, SCENE_Z[5]]} color="#c9ff9f" size={1.0} speed={0.22} />
      {/* cool sparks under the aurora */}
      <Motes count={90} area={[70, 40, 60]} center={[0, 6, SCENE_Z[7]]} color="#9fe0ff" size={0.8} speed={0.16} />
      {/* stardust approaching the portal */}
      <Motes count={120} area={[60, 40, 60]} center={[0, 6, SCENE_Z[8]]} color="#d9c9ff" size={0.9} speed={0.2} />
    </group>
  )
}
