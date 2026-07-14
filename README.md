# Infinite Dream World

A cinematic, scroll-driven 3D experience — one continuous drone-flight through a
surreal floating fantasy world. Not a portfolio, not a landing page. The world
*is* the content.

Built with **React + Vite + Three.js + React Three Fiber + Drei + GSAP +
Framer Motion + Postprocessing**.

## The journey

Scrolling never jumps — the camera glides along a smooth Catmull-Rom path while
the **entire sky, sun, light and fog rewrite themselves** through a full
day → golden hour → night → dawn cycle. Ten moods, one seamless flight:

| # | Scene | Mood |
|---|-------|------|
| I | Above the Clouds | bright morning |
| II | The Floating Isles | clear sky blue |
| III | Ancient Ruins | golden hour |
| IV | Crystal Valley | cyan & lavender |
| V | Waterfall Kingdom | fresh blue mist |
| VI | The Whispering Forest | golden green |
| VII | Sky Whale Sanctuary | pink sunset |
| VIII | Aurora Night | deep purple + aurora |
| IX | The Galaxy Portal | starlit void |
| X | Dream | soft rose dawn |

## What's alive in the world

- **Procedural gradient sky** (custom GLSL) with a soft sun disc + glow
- **Floating islands** with grassy caps, under-hangs and stylized trees
- **Interactive crystals** — hover to glow, **click for a particle burst**
- **Sky-waterfalls** flowing *upward* on animated shaders, with rising mist
- **Floating lanterns** (instanced) drifting up through the dusk
- **Sky whales** swimming slowly overhead
- **Aurora curtains** that bloom in over the night section
- **A swirling galaxy portal** to end the dream
- Drifting **volumetric clouds**, a **star field + Milky Way + shooting stars**
- Layered ambient **particles** — dust, pollen, fireflies, magic motes
- **Birds** in flight and **interactive butterflies** (click to change their path)
- Cinematic **bloom + vignette** post-processing
- Subtle **mouse parallax** on the camera
- A **generative ambient soundscape** synthesized live (no audio files)

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build → dist/
npm run preview  # preview the build
```

Click **enter the dream**, then scroll slowly and move the mouse. Toggle sound
and fullscreen from the top-right.

## Structure

```
src/
  experience/
    Experience.jsx   Canvas + ScrollControls + post-processing
    World.jsx        assembles the whole scene
    atmosphere.js    the 10 mood stops + per-frame sampler (sky/light/fog)
    CameraRig.jsx    scroll-driven Catmull-Rom camera + parallax
    GradientSky.jsx  procedural sky shader
    SceneLighting.jsx sun / ambient / hemisphere / fog, driven by scroll
    Islands · Crystals · Waterfall · Lanterns · Whale · Aurora · Portal
    Clouds · StarField · Particles · Birds · Butterflies
    store.js         bridges in-canvas scroll → the DOM overlay
  ui/
    Loader.jsx       intro / progress / "enter the dream"
    Overlay.jsx      logo · scene titles · sound · fullscreen · scroll hint
    audio.js         Web Audio generative ambient pad + chimes
```

## Performance notes

- Instancing for lanterns; reused geometries/materials; deterministic layout.
- Mobile detected at load → lower DPR, bloom intensity and SMAA disabled.
- `AdaptiveDpr` drops resolution under load to protect the frame rate.
- Respects `prefers-reduced-motion` (camera parallax + damping ease off).
