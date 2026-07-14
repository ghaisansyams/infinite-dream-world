import { useEffect, useState } from 'react'
import { useProgress } from '@react-three/drei'
import { AnimatePresence, motion } from 'framer-motion'

export default function Loader({ entered, onEnter }) {
  const { progress, active } = useProgress()
  // Hold the intro for a short beat, then reveal once the loader is idle.
  // (The world is largely procedural, so `progress` may never reach 100.)
  const [minElapsed, setMinElapsed] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setMinElapsed(true), 1600)
    return () => clearTimeout(t)
  }, [])
  const ready = minElapsed && !active

  return (
    <AnimatePresence>
      {!entered && (
        <motion.div
          className="loader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.6, ease: 'easeInOut' }}
        >
          <motion.div
            className="loader-inner"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.4 }}
          >
            <div className="loader-mark">∞</div>
            <h1 className="loader-title">Infinite Dream World</h1>
            <p className="loader-sub">A place that only exists while you are drifting through it.</p>

            <div className="loader-progress">
              <div className="loader-bar">
                <motion.div
                  className="loader-fill"
                  initial={{ width: '0%' }}
                  animate={{ width: ready ? '100%' : `${Math.max(Math.round(progress), 6)}%` }}
                  transition={{ duration: ready ? 0.8 : 1.4, ease: 'easeOut' }}
                />
              </div>
            </div>

            <AnimatePresence>
              {ready && (
                <motion.button
                  className="enter"
                  onClick={onEnter}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 1 }}
                  whileHover={{ letterSpacing: '0.42em' }}
                >
                  enter the dream
                </motion.button>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
