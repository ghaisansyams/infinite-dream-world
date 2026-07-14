import { useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { Float } from '@react-three/drei'
import { AdditiveBlending, Color } from 'three'
import { mulberry32, SCENE_Z } from './util'

const BURST_COUNT = 44

function Crystal({ position, scale = 1, color = '#8fe6ff', seed = 1 }) {
  const rng = useMemo(() => mulberry32(seed), [seed])
  const mat = useRef()
  const burstRef = useRef()
  const [hovered, setHovered] = useState(false)
  const active = useRef(0) // remaining life 1→0

  // pre-computed random burst velocities
  const velocities = useMemo(() => {
    const r = mulberry32(seed + 99)
    const v = new Float32Array(BURST_COUNT * 3)
    for (let i = 0; i < BURST_COUNT; i++) {
      const theta = r() * Math.PI * 2
      const phi = Math.acos(2 * r() - 1)
      const sp = 3 + r() * 5
      v[i * 3] = Math.sin(phi) * Math.cos(theta) * sp
      v[i * 3 + 1] = Math.cos(phi) * sp
      v[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * sp
    }
    return v
  }, [seed])

  const positions = useMemo(() => new Float32Array(BURST_COUNT * 3), [])
  const glow = useMemo(() => new Color(color), [color])

  useFrame((state, delta) => {
    // gentle hover-driven emissive breathing
    if (mat.current) {
      const base = hovered ? 2.6 : 1.3
      mat.current.emissiveIntensity = base + Math.sin(state.clock.elapsedTime * 2 + seed) * 0.25
    }
    // burst animation
    if (active.current > 0 && burstRef.current) {
      active.current = Math.max(0, active.current - delta * 0.9)
      const life = active.current
      const t = 1 - life
      const arr = burstRef.current.geometry.attributes.position.array
      for (let i = 0; i < BURST_COUNT; i++) {
        arr[i * 3] = velocities[i * 3] * t
        arr[i * 3 + 1] = velocities[i * 3 + 1] * t - t * t * 3
        arr[i * 3 + 2] = velocities[i * 3 + 2] * t
      }
      burstRef.current.geometry.attributes.position.needsUpdate = true
      burstRef.current.material.opacity = life
      burstRef.current.visible = true
    } else if (burstRef.current) {
      burstRef.current.visible = false
    }
  })

  const explode = (e) => {
    e.stopPropagation()
    active.current = 1
  }

  return (
    <group position={position} scale={scale}>
      <Float speed={1.4} rotationIntensity={0.5} floatIntensity={0.7} floatingRange={[-0.2, 0.2]}>
        <mesh
          rotation={[rng() * 6, rng() * 6, rng() * 6]}
          onPointerOver={(e) => {
            e.stopPropagation()
            setHovered(true)
            document.body.style.cursor = 'pointer'
          }}
          onPointerOut={() => {
            setHovered(false)
            document.body.style.cursor = 'default'
          }}
          onClick={explode}
        >
          <icosahedronGeometry args={[1, 0]} />
          <meshStandardMaterial
            ref={mat}
            color={color}
            emissive={color}
            emissiveIntensity={1.4}
            transparent
            opacity={0.92}
            roughness={0.15}
            metalness={0.1}
            flatShading
          />
        </mesh>
        {/* elongated core spike */}
        <mesh scale={[0.5, 1.9, 0.5]} position={[0, 0.3, 0]}>
          <octahedronGeometry args={[0.7, 0]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.2} transparent opacity={0.85} flatShading />
        </mesh>
      </Float>

      <points ref={burstRef} visible={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" count={BURST_COUNT} array={positions} itemSize={3} />
        </bufferGeometry>
        <pointsMaterial
          size={0.5}
          color={glow}
          transparent
          opacity={1}
          depthWrite={false}
          blending={AdditiveBlending}
          sizeAttenuation
        />
      </points>
    </group>
  )
}

export default function Crystals() {
  const clusters = useMemo(() => {
    const rng = mulberry32(555)
    const list = []
    // main crystal valley (scene IV) + a scattering near ruins & portal
    const homes = [
      { z: SCENE_Z[3], n: 9, color: '#8fe6ff' },
      { z: SCENE_Z[2], n: 3, color: '#c9b3ff' },
      { z: SCENE_Z[8], n: 5, color: '#9fd0ff' },
    ]
    homes.forEach((h, hi) => {
      for (let i = 0; i < h.n; i++) {
        list.push({
          key: `cr-${hi}-${i}`,
          position: [
            (rng() - 0.5) * 34,
            (rng() - 0.5) * 16 - 2,
            h.z + (rng() - 0.5) * 26,
          ],
          scale: 0.8 + rng() * 2.2,
          color: h.color,
          seed: Math.floor(rng() * 1e6) + 1,
        })
      }
    })
    return list
  }, [])

  return (
    <group>
      {clusters.map((c) => (
        <Crystal key={c.key} position={c.position} scale={c.scale} color={c.color} seed={c.seed} />
      ))}
    </group>
  )
}
