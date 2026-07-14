import { useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { useScroll } from '@react-three/drei'
import { AdditiveBlending, Vector3 } from 'three'
import { sampleAtmosphere } from './atmosphere'
import { mulberry32 } from './util'

const STAR_COUNT = 900

export default function StarField() {
  const scroll = useScroll()
  const { camera } = useThree()
  const group = useRef()
  const starMat = useRef()

  const { positions, colors } = useMemo(() => {
    const rng = mulberry32(31337)
    const positions = new Float32Array(STAR_COUNT * 3)
    const colors = new Float32Array(STAR_COUNT * 3)
    for (let i = 0; i < STAR_COUNT; i++) {
      // most stars on a shell; some concentrated into a milky-way band
      const band = rng() < 0.35
      const r = 300
      const theta = rng() * Math.PI * 2
      const phi = band
        ? Math.PI * 0.5 + (rng() - 0.5) * 0.5 + Math.sin(theta * 2) * 0.4
        : Math.acos(2 * rng() - 1)
      const x = r * Math.sin(phi) * Math.cos(theta)
      const y = Math.abs(r * Math.cos(phi)) * 0.8 + 20 // keep them mostly overhead
      const z = r * Math.sin(phi) * Math.sin(theta)
      positions.set([x, y, z], i * 3)
      const tint = band ? 0.75 + rng() * 0.25 : 1
      colors.set([tint, tint, 1], i * 3)
    }
    return { positions, colors }
  }, [])

  // shooting star state
  const shoot = useRef({ active: false, t: 0, next: 4, from: new Vector3(), to: new Vector3() })
  const shootRef = useRef()

  useFrame((state, delta) => {
    const a = sampleAtmosphere(scroll.offset)
    const nightOpacity = a.night
    if (group.current) group.current.position.copy(camera.position)
    if (starMat.current) {
      starMat.current.opacity = nightOpacity
      starMat.current.visible = nightOpacity > 0.02
    }

    // shooting stars, only meaningful at night
    const s = shoot.current
    if (nightOpacity > 0.5) {
      s.next -= delta
      if (!s.active && s.next <= 0) {
        s.active = true
        s.t = 0
        s.next = 5 + Math.random() * 8
        const sx = (Math.random() - 0.5) * 200
        s.from.set(sx, 120 + Math.random() * 40, -80 - Math.random() * 120)
        s.to.set(sx + 120, 40, s.from.z + 60)
      }
    }
    if (s.active && shootRef.current) {
      s.t += delta * 1.4
      const p = Math.min(s.t, 1)
      shootRef.current.position.lerpVectors(s.from, s.to, p)
      shootRef.current.material.opacity = Math.sin(p * Math.PI) * nightOpacity
      shootRef.current.visible = true
      if (p >= 1) s.active = false
    } else if (shootRef.current) {
      shootRef.current.visible = false
    }
  })

  return (
    <group ref={group}>
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" count={STAR_COUNT} array={positions} itemSize={3} />
          <bufferAttribute attach="attributes-color" count={STAR_COUNT} array={colors} itemSize={3} />
        </bufferGeometry>
        <pointsMaterial
          ref={starMat}
          size={1.4}
          sizeAttenuation
          vertexColors
          transparent
          opacity={0}
          depthWrite={false}
          blending={AdditiveBlending}
          toneMapped={false}
          fog={false}
        />
      </points>

      {/* a single reusable shooting star streak */}
      <mesh ref={shootRef} visible={false}>
        <sphereGeometry args={[0.6, 8, 8]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0} toneMapped={false} />
      </mesh>
    </group>
  )
}
