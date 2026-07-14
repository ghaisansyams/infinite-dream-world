import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useScroll } from '@react-three/drei'
import { AdditiveBlending, Color, DoubleSide } from 'three'
import { sampleAtmosphere } from './atmosphere'
import { SCENE_Z } from './util'

const vertex = /* glsl */ `
  varying vec2 vUv;
  uniform float uTime;
  void main() {
    vUv = uv;
    vec3 p = position;
    // gentle horizontal wave so the curtain ripples
    p.z += sin(p.x * 0.15 + uTime * 0.4) * 3.0;
    p.z += cos(p.x * 0.07 - uTime * 0.25) * 2.0;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`

const fragment = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform float uTime;
  uniform float uOpacity;
  uniform vec3 uColorA;
  uniform vec3 uColorB;

  float hash(float n){ return fract(sin(n) * 43758.5453); }
  float noise(vec2 p){
    vec2 i = floor(p), f = fract(p);
    float a = hash(i.x + i.y*57.0);
    float b = hash(i.x+1.0 + i.y*57.0);
    float c = hash(i.x + (i.y+1.0)*57.0);
    float d = hash(i.x+1.0 + (i.y+1.0)*57.0);
    vec2 u = f*f*(3.0-2.0*f);
    return mix(mix(a,b,u.x), mix(c,d,u.x), u.y);
  }

  void main() {
    // vertical streaks that drift horizontally
    float streak = noise(vec2(vUv.x * 8.0 + uTime * 0.15, vUv.y * 2.0));
    streak += noise(vec2(vUv.x * 20.0 - uTime * 0.1, vUv.y * 3.0)) * 0.5;

    float vfade = smoothstep(0.0, 0.35, vUv.y) * smoothstep(1.0, 0.5, vUv.y);
    float hfade = smoothstep(0.0, 0.1, vUv.x) * smoothstep(1.0, 0.9, vUv.x);

    vec3 col = mix(uColorA, uColorB, vUv.y + streak * 0.3);
    float alpha = streak * vfade * hfade * uOpacity;
    gl_FragColor = vec4(col, alpha);
  }
`

function Curtain({ position, rotation, width = 120, height = 40, colorA, colorB, seed = 0 }) {
  const scroll = useScroll()
  const uniforms = useMemo(
    () => ({
      uTime: { value: seed * 10 },
      uOpacity: { value: 0 },
      uColorA: { value: new Color(colorA) },
      uColorB: { value: new Color(colorB) },
    }),
    [colorA, colorB, seed]
  )
  useFrame((s) => {
    uniforms.uTime.value = s.clock.elapsedTime + seed * 10
    const a = sampleAtmosphere(scroll.offset)
    uniforms.uOpacity.value = a.aurora * 0.9
  })
  return (
    <mesh position={position} rotation={rotation}>
      <planeGeometry args={[width, height, 60, 1]} />
      <shaderMaterial
        vertexShader={vertex}
        fragmentShader={fragment}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        side={DoubleSide}
        blending={AdditiveBlending}
        toneMapped={false}
      />
    </mesh>
  )
}

export default function Aurora() {
  const z = SCENE_Z[7]
  return (
    <group>
      <Curtain position={[0, 24, z - 22]} rotation={[0, 0, 0]} colorA="#3affb0" colorB="#6f7bff" seed={0} width={120} height={44} />
      <Curtain position={[-22, 28, z - 46]} rotation={[0, 0.3, 0.1]} colorA="#5fffd0" colorB="#a06fff" seed={1} width={100} height={50} />
      <Curtain position={[26, 20, z + 8]} rotation={[0, -0.3, -0.08]} colorA="#3fe6ff" colorB="#7fff9f" seed={2} width={90} height={42} />
    </group>
  )
}
