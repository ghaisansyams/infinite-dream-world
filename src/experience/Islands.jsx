import { useMemo } from 'react'
import { Float } from '@react-three/drei'
import { mulberry32, SCENE_Z, lerp } from './util'

// ── A single stylized floating island: grassy top, tapering rock base ──
function FloatingIsland({ position, scale = 1, rockColor = '#6b5a72', grassColor = '#8fc07a', seed = 1 }) {
  const rng = useMemo(() => mulberry32(seed), [seed])
  const rot = useMemo(() => rng() * Math.PI * 2, [rng])
  const floatSpeed = 0.6 + rng() * 0.6
  const floatRange = 0.6 + rng() * 0.8

  return (
    <Float speed={floatSpeed} rotationIntensity={0.12} floatIntensity={floatRange} floatingRange={[-0.4, 0.4]}>
      <group position={position} scale={scale} rotation={[0, rot, 0]}>
        {/* rock base — a flipped, low-poly cone tapering to a point */}
        <mesh rotation={[Math.PI, 0, 0]} castShadow>
          <coneGeometry args={[3.4, 6.5, 7, 3]} />
          <meshStandardMaterial color={rockColor} flatShading roughness={0.95} metalness={0.02} />
        </mesh>
        {/* under-hang chunk for silhouette interest */}
        <mesh position={[1.1, -3.4, 0.4]} rotation={[Math.PI * 0.9, 0.3, 0.2]}>
          <coneGeometry args={[1.3, 3.2, 6, 1]} />
          <meshStandardMaterial color={rockColor} flatShading roughness={0.95} />
        </mesh>
        {/* grassy cap */}
        <mesh position={[0, 0.35, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[3.45, 3.2, 1.0, 7]} />
          <meshStandardMaterial color={grassColor} flatShading roughness={0.85} />
        </mesh>
        {/* soft domed grass to round the top */}
        <mesh position={[0, 0.75, 0]} scale={[1, 0.35, 1]}>
          <sphereGeometry args={[3.1, 12, 8]} />
          <meshStandardMaterial color={grassColor} flatShading roughness={0.85} />
        </mesh>
      </group>
    </Float>
  )
}

// ── A stylized low-poly tree ──
export function StylizedTree({ position = [0, 0, 0], scale = 1, canopy = '#7bb765' }) {
  return (
    <Float speed={1.2} rotationIntensity={0.06} floatIntensity={0.15} floatingRange={[-0.05, 0.05]}>
      <group position={position} scale={scale}>
        <mesh position={[0, 0.9, 0]}>
          <cylinderGeometry args={[0.12, 0.2, 1.8, 6]} />
          <meshStandardMaterial color="#6b4a34" flatShading roughness={1} />
        </mesh>
        <mesh position={[0, 2.1, 0]}>
          <coneGeometry args={[0.95, 1.6, 7]} />
          <meshStandardMaterial color={canopy} flatShading roughness={0.9} />
        </mesh>
        <mesh position={[0, 2.9, 0]}>
          <coneGeometry args={[0.7, 1.3, 7]} />
          <meshStandardMaterial color={canopy} flatShading roughness={0.9} />
        </mesh>
        <mesh position={[0, 3.6, 0]}>
          <coneGeometry args={[0.45, 1.0, 7]} />
          <meshStandardMaterial color={canopy} flatShading roughness={0.9} />
        </mesh>
      </group>
    </Float>
  )
}

export default function Islands() {
  // Build a stable scatter of islands around each scene anchor.
  const items = useMemo(() => {
    const rng = mulberry32(20260709)
    const list = []
    const grassByScene = [
      '#a7d18c', '#8fc07a', '#c7b06a', '#9fd6cf', '#8fc7c0',
      '#b7cf7a', '#c99ab0', '#5f6b9a', '#6a5f9a', '#d9b7c9',
    ]
    const rockByScene = [
      '#7c6f86', '#6b5a72', '#8a6b52', '#5f6b86', '#5a6b86',
      '#6b5a4a', '#6b4a62', '#2f2f52', '#2a2148', '#7c6a86',
    ]

    SCENE_Z.forEach((z, si) => {
      const count = si === 0 ? 2 : si === 9 ? 1 : 3
      for (let i = 0; i < count; i++) {
        const side = rng() > 0.5 ? 1 : -1
        const x = side * lerp(6, 26, rng())
        const y = lerp(-8, 10, rng())
        const zz = z + lerp(-18, 14, rng())
        const scale = lerp(0.7, 2.1, rng())
        list.push({
          key: `isl-${si}-${i}`,
          position: [x, y, zz],
          scale,
          grass: grassByScene[si],
          rock: rockByScene[si],
          seed: Math.floor(rng() * 1e6) + 1,
          // trees mostly in early/forest scenes
          trees: (si <= 1 || si === 5) && scale > 1.0 ? Math.floor(rng() * 3) + 1 : 0,
          treeColor: si === 5 ? '#8fbf5f' : '#7bb765',
        })
      }
    })
    return list
  }, [])

  return (
    <group>
      {items.map((it) => (
        <group key={it.key}>
          <FloatingIsland
            position={it.position}
            scale={it.scale}
            grassColor={it.grass}
            rockColor={it.rock}
            seed={it.seed}
          />
          {it.trees > 0 &&
            Array.from({ length: it.trees }).map((_, ti) => {
              const r = mulberry32(it.seed + ti * 7)
              const a = r() * Math.PI * 2
              const rad = r() * 2.0 * it.scale
              return (
                <StylizedTree
                  key={`${it.key}-t${ti}`}
                  position={[
                    it.position[0] + Math.cos(a) * rad,
                    it.position[1] + 1.2 * it.scale,
                    it.position[2] + Math.sin(a) * rad,
                  ]}
                  scale={(0.7 + r() * 0.6) * it.scale}
                  canopy={it.treeColor}
                />
              )
            })}
        </group>
      ))}
    </group>
  )
}
