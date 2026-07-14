import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { mulberry32, SCENE_Z } from './util'

function Bird({ center, radius, height, speed, phase, size, color }) {
  const group = useRef()
  const lwing = useRef()
  const rwing = useRef()

  useFrame((state) => {
    const t = state.clock.elapsedTime * speed + phase
    if (group.current) {
      const x = center[0] + Math.cos(t) * radius
      const z = center[2] + Math.sin(t) * radius * 0.7
      const y = center[1] + Math.sin(t * 2) * height
      group.current.position.set(x, y, z)
      group.current.rotation.y = -t + Math.PI
    }
    const flap = Math.sin(state.clock.elapsedTime * 9 + phase) * 0.6
    if (lwing.current) lwing.current.rotation.z = 0.3 + flap
    if (rwing.current) rwing.current.rotation.z = -0.3 - flap
  })

  return (
    <group ref={group} scale={size}>
      <mesh ref={lwing}>
        <coneGeometry args={[0.25, 2, 3]} />
        <meshStandardMaterial color={color} flatShading />
      </mesh>
      <mesh ref={rwing} rotation={[0, Math.PI, 0]}>
        <coneGeometry args={[0.25, 2, 3]} />
        <meshStandardMaterial color={color} flatShading />
      </mesh>
    </group>
  )
}

export default function Birds() {
  const flock = useMemo(() => {
    const rng = mulberry32(909)
    const arr = []
    const centers = [SCENE_Z[0], SCENE_Z[1], SCENE_Z[4]]
    centers.forEach((z, ci) => {
      const n = 4 + Math.floor(rng() * 3)
      const cx = (rng() - 0.5) * 30
      const cy = 6 + rng() * 12
      for (let i = 0; i < n; i++) {
        arr.push({
          key: `b-${ci}-${i}`,
          center: [cx + (rng() - 0.5) * 8, cy + (rng() - 0.5) * 6, z + (rng() - 0.5) * 20],
          radius: 8 + rng() * 14,
          height: 1 + rng() * 3,
          speed: 0.15 + rng() * 0.2,
          phase: rng() * Math.PI * 2,
          size: 0.7 + rng() * 0.6,
          color: '#3a3348',
        })
      }
    })
    return arr
  }, [])

  return (
    <group>
      {flock.map(({ key, ...b }) => (
        <Bird key={key} {...b} />
      ))}
    </group>
  )
}
