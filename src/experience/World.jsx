import GradientSky from './GradientSky'
import SceneLighting from './SceneLighting'
import CameraRig from './CameraRig'
import Islands from './Islands'
import Crystals from './Crystals'
import Waterfall from './Waterfall'
import Lanterns from './Lanterns'
import Whale from './Whale'
import Aurora from './Aurora'
import Portal from './Portal'
import CloudField from './Clouds'
import StarField from './StarField'
import Particles from './Particles'
import Birds from './Birds'
import Butterflies from './Butterflies'

// The entire dream world, assembled. Everything reads the shared scroll
// offset, so the whole scene is one continuous cinematic journey.
export default function World({ reducedMotion }) {
  return (
    <>
      <CameraRig reducedMotion={reducedMotion} />
      <GradientSky />
      <SceneLighting />
      <StarField />
      <CloudField />

      <Islands />
      <Crystals />
      <Waterfall />
      <Lanterns />
      <Whale />
      <Aurora />
      <Portal />

      <Birds />
      <Butterflies />
      <Particles />
    </>
  )
}
