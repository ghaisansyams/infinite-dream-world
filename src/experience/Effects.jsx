import { EffectComposer, Bloom, Vignette, ToneMapping } from '@react-three/postprocessing'
import { ToneMappingMode, KernelSize } from 'postprocessing'

// Cinematic post. The scene renders in linear space; Bloom picks up the HDR
// emissives (crystals, lanterns, aurora, portal, sun) and the ToneMapping pass
// applies ACES + the final sRGB encode so the whole image is colour-managed.
export default function Effects({ quality = 'high' }) {
  return (
    <EffectComposer disableNormalPass multisampling={quality === 'low' ? 0 : 4}>
      <Bloom
        mipmapBlur={false}
        kernelSize={KernelSize.HUGE}
        intensity={quality === 'low' ? 0.7 : 1.0}
        luminanceThreshold={1.0}
        luminanceSmoothing={0.2}
      />
      <Vignette eskil={false} offset={0.3} darkness={0.5} />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
    </EffectComposer>
  )
}
