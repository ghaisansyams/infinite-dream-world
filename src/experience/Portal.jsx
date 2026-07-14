import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { AdditiveBlending, Color } from 'three'
import { Motes } from './Particles'
import { SCENE_Z } from './util'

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
  uniform float uTime;
  uniform vec3 uInner;
  uniform vec3 uOuter;

  void main() {
    vec2 p = vUv - 0.5;
    float r = length(p) * 2.0;      // 0 center → 1 edge
    float a = atan(p.y, p.x);

    // spiral galaxy arms
    float arms = sin(a * 3.0 + r * 10.0 - uTime * 1.2);
    float spiral = smoothstep(0.2, 1.0, arms) * (1.0 - r);

    float core = smoothstep(0.5, 0.0, r);        // bright center
    float ring = smoothstep(1.0, 0.7, r) * smoothstep(0.0, 0.25, r);

    vec3 col = mix(uOuter, uInner, core);
    col += spiral * uInner * 0.8;
    col += core * uInner * 1.5;

    float alpha = (ring + core + spiral * 0.6);
    alpha *= smoothstep(1.0, 0.75, r); // clip to disc
    gl_FragColor = vec4(col, alpha);
  }
`

export default function Portal() {
  const z = SCENE_Z[9] - 12
  const ring = useRef()
  const disc = useRef()
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uInner: { value: new Color('#bff4ff') },
      uOuter: { value: new Color('#7a4bd0') },
    }),
    []
  )

  useFrame((s) => {
    uniforms.uTime.value = s.clock.elapsedTime
    if (ring.current) ring.current.rotation.z = s.clock.elapsedTime * 0.15
    if (disc.current) disc.current.rotation.z = -s.clock.elapsedTime * 0.05
  })

  return (
    <group position={[0, 9, z]}>
      {/* swirling galaxy disc */}
      <mesh ref={disc}>
        <planeGeometry args={[46, 46]} />
        <shaderMaterial
          vertexShader={vertex}
          fragmentShader={fragment}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          blending={AdditiveBlending}
          toneMapped={false}
        />
      </mesh>
      {/* glowing ring */}
      <mesh ref={ring}>
        <torusGeometry args={[16, 0.5, 16, 120]} />
        <meshStandardMaterial color="#bff4ff" emissive="#8fdcff" emissiveIntensity={3} toneMapped={false} />
      </mesh>
      <Motes count={120} area={[40, 40, 10]} center={[0, 0, 0]} size={0.9} speed={0.3} color="#bff4ff" />
    </group>
  )
}
