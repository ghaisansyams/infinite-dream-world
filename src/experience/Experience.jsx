import { Suspense, useMemo } from 'react'
import { Canvas } from '@react-three/fiber'
import { ScrollControls, useScroll, AdaptiveDpr, Preload } from '@react-three/drei'
import { NoToneMapping } from 'three'
import { useFrame } from '@react-three/fiber'
import World from './World'
import Effects from './Effects'
import { PAGES } from './atmosphere'
import { setOffset } from './store'

function ScrollReporter() {
  const scroll = useScroll()
  useFrame(() => setOffset(scroll.offset))
  return null
}

export default function Experience() {
  const isMobile = useMemo(
    () => typeof window !== 'undefined' && window.matchMedia('(max-width: 820px)').matches,
    []
  )
  const reducedMotion = useMemo(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    []
  )
  const quality = isMobile ? 'low' : 'high'

  return (
    <Canvas
      dpr={isMobile ? [1, 1.5] : [1, 2]}
      gl={{
        antialias: false,
        powerPreference: 'high-performance',
        alpha: false,
        stencil: false,
        depth: true,
      }}
      camera={{ fov: 55, near: 0.1, far: 1200, position: [0, 22, 30] }}
      onCreated={({ gl }) => {
        // tone mapping is handled by the ToneMapping pass in the composer
        gl.toneMapping = NoToneMapping
      }}
    >
      <Suspense fallback={null}>
        <ScrollControls pages={PAGES} damping={0.32} maxSpeed={0.35}>
          <ScrollReporter />
          <World reducedMotion={reducedMotion} />
        </ScrollControls>
        <Effects quality={quality} />
        <Preload all />
      </Suspense>
      <AdaptiveDpr pixelated />
    </Canvas>
  )
}
