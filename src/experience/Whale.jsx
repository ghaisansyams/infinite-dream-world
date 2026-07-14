import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { SCENE_Z } from './util'

function OneWhale({ position = [0, 0, 0], scale = 1, speed = 1, phase = 0, color = '#3a4a7a', range = 90 }) {
  const group = useRef()
  const tail = useRef()

  useFrame((state) => {
    const t = state.clock.elapsedTime * 0.06 * speed + phase
    if (group.current) {
      // slow horizontal drift, wrapping across a wide band
      const x = ((t % 1) - 0.5) * range + position[0]
      group.current.position.set(x, position[1] + Math.sin(t * 6) * 2.2, position[2])
      group.current.rotation.z = Math.sin(t * 6) * 0.08
      group.current.rotation.y = Math.sin(t * 6) * 0.05 // faces its travel direction (+X)
    }
    if (tail.current) tail.current.rotation.y = Math.sin(state.clock.elapsedTime * 1.2 + phase) * 0.4
  })

  return (
    <group ref={group} position={position} scale={scale}>
      {/* body */}
      <mesh scale={[2.6, 1.0, 1.0]}>
        <sphereGeometry args={[2.4, 20, 16]} />
        <meshStandardMaterial color={color} roughness={0.7} flatShading />
      </mesh>
      {/* glowing underbelly */}
      <mesh scale={[2.5, 0.5, 0.95]} position={[0, -0.9, 0]}>
        <sphereGeometry args={[2.3, 18, 12]} />
        <meshStandardMaterial color="#9fc6ff" emissive="#7fb0ff" emissiveIntensity={0.8} roughness={0.6} transparent opacity={0.9} />
      </mesh>
      {/* pectoral fins */}
      <mesh position={[0, -0.4, 1.9]} rotation={[0.5, 0, 0.3]}>
        <coneGeometry args={[0.7, 2.6, 4]} />
        <meshStandardMaterial color={color} flatShading />
      </mesh>
      <mesh position={[0, -0.4, -1.9]} rotation={[-0.5, 0, 0.3]}>
        <coneGeometry args={[0.7, 2.6, 4]} />
        <meshStandardMaterial color={color} flatShading />
      </mesh>
      {/* tail */}
      <group ref={tail} position={[-6.2, 0.2, 0]}>
        <mesh rotation={[0, 0, Math.PI * 0.5]} scale={[0.4, 1, 1]}>
          <coneGeometry args={[2.4, 3.2, 4]} />
          <meshStandardMaterial color={color} flatShading />
        </mesh>
      </group>
    </group>
  )
}

export default function Whale() {
  const z = SCENE_Z[6]
  return (
    <group>
      <OneWhale position={[0, 6, z]} scale={1.7} speed={1} phase={0.1} range={110} color="#3d4d80" />
      <OneWhale position={[10, -6, z - 34]} scale={0.9} speed={1.4} phase={0.55} range={140} color="#4a5a8f" />
    </group>
  )
}
