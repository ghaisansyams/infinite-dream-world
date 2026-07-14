import { useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { useScroll } from '@react-three/drei'
import { CatmullRomCurve3, Vector3 } from 'three'
import { damp3 } from 'maath/easing'

// Waypoints for the flight. One camera position + one look-at target per
// scene; Catmull-Rom smooths them into a continuous drone path so the
// camera never snaps — it rises, banks, drifts close, then reveals.
const CAM = [
  [0, 22, 30],
  [-14, 12, -30],
  [16, 8, -78],
  [-10, 14, -128],
  [8, 18, -176],
  [-12, 7, -224],
  [10, 21, -272],
  [-6, 16, -320],
  [4, 12, -366],
  [0, 10, -412],
]

const LOOK = [
  [0, 12, -20],
  [6, 6, -78],
  [-4, 4, -128],
  [4, 8, -176],
  [-6, 6, -224],
  [8, 5, -272],
  [-8, 14, -320],
  [4, 17, -366],
  [0, 16, -410],
  [0, 12, -470],
]

const camCurve = new CatmullRomCurve3(CAM.map((p) => new Vector3(...p)), false, 'catmullrom', 0.5)
const lookCurve = new CatmullRomCurve3(LOOK.map((p) => new Vector3(...p)), false, 'catmullrom', 0.5)

const _pos = new Vector3(0, 22, 30) // start at the first waypoint, no swoop from origin
const _target = new Vector3()
const _lookTarget = new Vector3()

export default function CameraRig({ reducedMotion = false }) {
  const scroll = useScroll()
  const { camera, pointer } = useThree()
  const smoothLook = useRef(new Vector3(0, 12, -20))

  useFrame((_, delta) => {
    const t = Math.min(Math.max(scroll.offset, 0.0001), 0.9999)

    camCurve.getPoint(t, _target)
    lookCurve.getPoint(t, _lookTarget)

    // Subtle mouse parallax — the world breathes with the pointer.
    const par = reducedMotion ? 0 : 1
    _target.x += pointer.x * 2.2 * par
    _target.y += pointer.y * 1.4 * par
    _lookTarget.x += pointer.x * 1.1 * par
    _lookTarget.y += pointer.y * 0.7 * par

    // Damp toward the sampled path for buttery, lagged motion.
    damp3(_pos, _target, reducedMotion ? 0.02 : 0.28, delta)
    camera.position.copy(_pos)

    damp3(smoothLook.current, _lookTarget, reducedMotion ? 0.02 : 0.35, delta)
    camera.lookAt(smoothLook.current)
  })

  return null
}
