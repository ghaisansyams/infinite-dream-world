import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Color, DoubleSide } from 'three'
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
  uniform vec3 uColorA;
  uniform vec3 uColorB;

  float hash(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
  float noise(vec2 p){
    vec2 i = floor(p); vec2 f = fract(p);
    float a = hash(i), b = hash(i+vec2(1,0)), c = hash(i+vec2(0,1)), d = hash(i+vec2(1,1));
    vec2 u = f*f*(3.0-2.0*f);
    return mix(mix(a,b,u.x), mix(c,d,u.x), u.y);
  }

  void main() {
    // flow travels upward (into the sky)
    vec2 uv = vUv;
    float flow = uv.y * 6.0 - uTime * 1.8;
    float streak = noise(vec2(uv.x * 18.0, flow));
    streak += noise(vec2(uv.x * 40.0, flow * 1.7)) * 0.5;
    streak = smoothstep(0.35, 1.0, streak);

    vec3 col = mix(uColorA, uColorB, uv.y);
    col += streak * 0.5;

    // fade at the very top & the side edges
    float edge = smoothstep(0.0, 0.12, uv.x) * smoothstep(1.0, 0.88, uv.x);
    float topFade = smoothstep(1.0, 0.55, uv.y);
    float botFade = smoothstep(0.0, 0.18, uv.y);
    float alpha = (0.55 + streak * 0.5) * edge * topFade * botFade;

    gl_FragColor = vec4(col, alpha);
  }
`

function FallCurtain({ position, rotation = [0, 0, 0], width = 6, height = 26 }) {
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uColorA: { value: new Color('#bfe6ff') },
      uColorB: { value: new Color('#ffffff') },
    }),
    []
  )
  useFrame((s) => (uniforms.uTime.value = s.clock.elapsedTime))
  return (
    <mesh position={position} rotation={rotation}>
      <planeGeometry args={[width, height, 1, 1]} />
      <shaderMaterial
        vertexShader={vertex}
        fragmentShader={fragment}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        side={DoubleSide}
        toneMapped={false}
      />
    </mesh>
  )
}

export default function Waterfall() {
  const z = SCENE_Z[4]
  const ref = useRef()
  return (
    <group ref={ref} position={[-10, -4, z]}>
      <FallCurtain position={[0, 6, 0]} width={7} height={30} />
      <FallCurtain position={[4, 4, -3]} rotation={[0, 0.5, 0]} width={4} height={22} />
      <FallCurtain position={[-4, 5, 2]} rotation={[0, -0.4, 0]} width={5} height={26} />
      {/* rising mist at the base and along the fall */}
      <Motes count={70} area={[12, 30, 12]} center={[0, 8, 0]} size={0.8} speed={0.4} color="#eaf6ff" />
      <Motes count={40} area={[12, 8, 12]} center={[0, -4, 0]} size={1.1} speed={0.25} color="#ffffff" />
    </group>
  )
}
