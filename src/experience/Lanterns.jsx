import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Object3D } from 'three'
import { mulberry32, SCENE_Z } from './util'

const COUNT = 140

export default function Lanterns() {
  const ref = useRef()
  const dummy = useMemo(() => new Object3D(), [])

  const data = useMemo(() => {
    const rng = mulberry32(7777)
    const arr = []
    // span the warm dusk stretch: forest → whale → night
    const zStart = SCENE_Z[5] + 20
    const zEnd = SCENE_Z[8] - 20
    for (let i = 0; i < COUNT; i++) {
      arr.push({
        x: (rng() - 0.5) * 70,
        z: zStart + rng() * (zEnd - zStart),
        baseY: -14 + rng() * 8,
        span: 26 + rng() * 20,
        speed: 0.25 + rng() * 0.5,
        phase: rng() * Math.PI * 2,
        scale: 0.25 + rng() * 0.5,
        sway: 1 + rng() * 2.5,
      })
    }
    return arr
  }, [])

  useFrame((state) => {
    if (!ref.current) return
    const t = state.clock.elapsedTime
    for (let i = 0; i < COUNT; i++) {
      const d = data[i]
      const rise = ((t * d.speed + d.phase) % 1) // 0..1 loop
      const y = d.baseY + rise * d.span
      const x = d.x + Math.sin(t * 0.3 + d.phase) * d.sway
      dummy.position.set(x, y, d.z)
      const s = d.scale * (0.85 + Math.sin(t * 2 + d.phase) * 0.15)
      dummy.scale.setScalar(s)
      dummy.updateMatrix()
      ref.current.setMatrixAt(i, dummy.matrix)
    }
    ref.current.instanceMatrix.needsUpdate = true
  })

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, COUNT]} frustumCulled={false}>
      <sphereGeometry args={[1, 10, 10]} />
      <meshStandardMaterial
        color="#ffd9a0"
        emissive="#ffb867"
        emissiveIntensity={2.4}
        toneMapped={false}
        roughness={0.4}
      />
    </instancedMesh>
  )
}
