import { useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { Vector3 } from 'three'
import { mulberry32, SCENE_Z } from './util'

function Butterfly({ home, color, phase, seed }) {
  const group = useRef()
  const lwing = useRef()
  const rwing = useRef()
  const target = useRef(new Vector3(...home))
  const pos = useRef(new Vector3(...home))
  const rng = useMemo(() => mulberry32(seed), [seed])
  const [excited, setExcited] = useState(0)

  const pickTarget = () => {
    target.current.set(
      home[0] + (rng() - 0.5) * 16,
      home[1] + (rng() - 0.5) * 10,
      home[2] + (rng() - 0.5) * 16
    )
  }

  useFrame((state, delta) => {
    // occasionally wander to a new target; clicking forces a new one + burst of speed
    if (pos.current.distanceTo(target.current) < 1.5 || rng() < 0.004) pickTarget()
    const speed = (0.6 + excited) * delta
    pos.current.lerp(target.current, Math.min(speed, 1))
    // add fluttery bob
    const bob = Math.sin(state.clock.elapsedTime * 4 + phase) * 0.4
    if (group.current) {
      group.current.position.set(pos.current.x, pos.current.y + bob, pos.current.z)
      const dir = target.current.clone().sub(pos.current)
      group.current.rotation.y = Math.atan2(dir.x, dir.z)
    }
    const flap = Math.abs(Math.sin(state.clock.elapsedTime * (12 + excited * 20) + phase)) * 1.3
    if (lwing.current) lwing.current.rotation.y = flap
    if (rwing.current) rwing.current.rotation.y = -flap
    if (excited > 0) setExcited((e) => Math.max(0, e - delta))
  })

  const onClick = (e) => {
    e.stopPropagation()
    pickTarget()
    setExcited(2.5)
  }

  return (
    <group
      ref={group}
      onClick={onClick}
      onPointerOver={(e) => {
        e.stopPropagation()
        document.body.style.cursor = 'pointer'
      }}
      onPointerOut={() => (document.body.style.cursor = 'default')}
    >
      <mesh ref={lwing} position={[0.02, 0, 0]}>
        <planeGeometry args={[0.9, 1.2]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.9} side={2} transparent opacity={0.92} />
      </mesh>
      <mesh ref={rwing} position={[-0.02, 0, 0]}>
        <planeGeometry args={[0.9, 1.2]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.9} side={2} transparent opacity={0.92} />
      </mesh>
      <mesh>
        <capsuleGeometry args={[0.06, 0.7, 4, 6]} />
        <meshStandardMaterial color="#2a2233" />
      </mesh>
    </group>
  )
}

export default function Butterflies() {
  const bees = useMemo(() => {
    const rng = mulberry32(1212)
    const colors = ['#ffb3d9', '#b3e0ff', '#ffd28f', '#c9b3ff', '#a9ffd0']
    const arr = []
    // clustered in the whispering forest, with a few in the crystal valley
    const homes = [SCENE_Z[5], SCENE_Z[5], SCENE_Z[3]]
    homes.forEach((z, hi) => {
      const n = hi === 2 ? 3 : 5
      for (let i = 0; i < n; i++) {
        arr.push({
          key: `bf-${hi}-${i}`,
          home: [(rng() - 0.5) * 26, (rng() - 0.5) * 12, z + (rng() - 0.5) * 20],
          color: colors[Math.floor(rng() * colors.length)],
          phase: rng() * Math.PI * 2,
          seed: Math.floor(rng() * 1e6) + 1,
        })
      }
    })
    return arr
  }, [])

  return (
    <group>
      {bees.map(({ key, ...b }) => (
        <Butterfly key={key} {...b} />
      ))}
    </group>
  )
}
