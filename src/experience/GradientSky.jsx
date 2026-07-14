import { useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { useScroll } from '@react-three/drei'
import { BackSide, Color, Vector3 } from 'three'
import { sampleAtmosphere } from './atmosphere'

const vertex = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = position;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
  }
`

const fragment = /* glsl */ `
  precision highp float;
  varying vec3 vDir;
  uniform vec3 uTop;
  uniform vec3 uMid;
  uniform vec3 uHorizon;
  uniform vec3 uSun;
  uniform vec3 uSunDir;
  uniform float uSunSize;
  uniform float uTime;

  // cheap hash noise for a faint atmospheric shimmer
  float hash(vec3 p){ return fract(sin(dot(p, vec3(12.9898,78.233,37.719))) * 43758.5453); }

  void main() {
    vec3 dir = normalize(vDir);
    float h = dir.y;

    vec3 col = mix(uHorizon, uMid, smoothstep(-0.08, 0.30, h));
    col = mix(col, uTop, smoothstep(0.28, 0.92, h));

    // sun disc + layered glow
    vec3 sd = normalize(uSunDir);
    float d = max(dot(dir, sd), 0.0);
    float disc = smoothstep(1.0 - uSunSize, 1.0 - uSunSize * 0.15, d);
    float glow = pow(d, 6.0) * 0.35 + pow(d, 48.0) * 0.9;
    col += uSun * (disc * 1.6 + glow);

    // faint drifting shimmer near horizon so the sky feels alive
    float shimmer = hash(floor(dir * 40.0) + floor(uTime * 0.05)) * 0.012;
    col += shimmer * (1.0 - abs(h));

    // output linear — the EffectComposer's ToneMapping pass encodes to sRGB
    gl_FragColor = vec4(col, 1.0);
  }
`

export default function GradientSky() {
  const scroll = useScroll()
  const group = useRef()
  const { camera } = useThree()

  const uniforms = useMemo(
    () => ({
      uTop: { value: new Color('#5fa8ff') },
      uMid: { value: new Color('#bfe0ff') },
      uHorizon: { value: new Color('#f2f8ff') },
      uSun: { value: new Color('#fff4d6') },
      uSunDir: { value: new Vector3(0.35, 0.28, -1).normalize() },
      uSunSize: { value: 0.04 },
      uTime: { value: 0 },
    }),
    []
  )

  useFrame((state) => {
    const a = sampleAtmosphere(scroll.offset)
    uniforms.uTop.value.copy(a.top)
    uniforms.uMid.value.copy(a.mid)
    uniforms.uHorizon.value.copy(a.horizon)
    uniforms.uSun.value.copy(a.sun)
    uniforms.uSunDir.value.set(a.sunPos[0], a.sunPos[1], a.sunPos[2]).normalize()
    uniforms.uSunSize.value = a.sunSize
    uniforms.uTime.value = state.clock.elapsedTime

    // keep the dome centered on the camera so it's an infinite backdrop
    if (group.current) group.current.position.copy(camera.position)
  })

  return (
    <group ref={group}>
      <mesh frustumCulled={false}>
        <sphereGeometry args={[600, 32, 24]} />
        <shaderMaterial
          vertexShader={vertex}
          fragmentShader={fragment}
          uniforms={uniforms}
          side={BackSide}
          depthWrite={false}
          fog={false}
          toneMapped={false}
        />
      </mesh>
    </group>
  )
}
