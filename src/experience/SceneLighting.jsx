import { useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { useScroll } from '@react-three/drei'
import { Color } from 'three'
import { sampleAtmosphere } from './atmosphere'

export default function SceneLighting() {
  const scroll = useScroll()
  const { scene, camera } = useThree()
  const sun = useRef()
  const ambient = useRef()
  const hemi = useRef()
  const fog = useRef()

  useFrame(() => {
    const a = sampleAtmosphere(scroll.offset)

    if (sun.current) {
      sun.current.color.copy(a.sun)
      sun.current.intensity = a.sunIntensity
      // place the sun far along its sky direction, following the camera
      sun.current.position.set(
        camera.position.x + a.sunPos[0] * 120,
        camera.position.y + a.sunPos[1] * 120 + 40,
        camera.position.z + a.sunPos[2] * 120
      )
    }
    if (ambient.current) {
      ambient.current.color.copy(a.ambient)
      ambient.current.intensity = 0.55 + (1 - a.night) * 0.25
    }
    if (hemi.current) {
      hemi.current.color.copy(a.hemi)
      hemi.current.intensity = 0.6
    }
    if (fog.current) {
      fog.current.color.copy(a.fog)
      // thinner fog at night so stars & aurora read clearly
      fog.current.density = 0.0011 - a.night * 0.0005
    }
    scene.fog = fog.current
  })

  return (
    <>
      <fogExp2 ref={fog} attach="fog" args={['#dfeeff', 0.0011]} />
      <ambientLight ref={ambient} intensity={0.6} color={new Color('#cfe6ff')} />
      <hemisphereLight ref={hemi} intensity={0.6} color={'#ffffff'} groundColor={'#5b6b8c'} />
      <directionalLight ref={sun} intensity={1.15} color={new Color('#fff4d6')} position={[40, 60, -100]} />
    </>
  )
}
