import { useEffect, useState, useSyncExternalStore } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { SCENES } from '../experience/atmosphere'
import { subscribe, getSnapshot } from '../experience/store'
import { startAudio, stopAudio } from './audio'

function useScene() {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
}

function SoundIcon({ on }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 5 6 9H2v6h4l5 4V5z" />
      {on ? (
        <>
          <path d="M15.5 8.5a5 5 0 0 1 0 7" />
          <path d="M18.5 5.5a9 9 0 0 1 0 13" />
        </>
      ) : (
        <path d="M22 9l-6 6M16 9l6 6" />
      )}
    </svg>
  )
}

function FullscreenIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 3H5a2 2 0 0 0-2 2v3M16 3h3a2 2 0 0 1 2 2v3M8 21H5a2 2 0 0 1-2-2v-3M16 21h3a2 2 0 0 0 2-2v-3" />
    </svg>
  )
}

export default function Overlay({ soundOn, setSoundOn }) {
  const scene = useScene()
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onWheel = () => setScrolled(true)
    window.addEventListener('wheel', onWheel, { passive: true, once: true })
    window.addEventListener('touchmove', onWheel, { passive: true, once: true })
    return () => {
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('touchmove', onWheel)
    }
  }, [])

  const toggleSound = () => {
    if (soundOn) {
      stopAudio()
      setSoundOn(false)
    } else {
      startAudio()
      setSoundOn(true)
    }
  }

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen?.()
    else document.exitFullscreen?.()
  }

  const current = SCENES[scene] || SCENES[0]

  return (
    <div className="overlay">
      {/* logo */}
      <div className="brand">
        <span className="brand-mark">∞</span>
        <span className="brand-name">Infinite&nbsp;Dream&nbsp;World</span>
      </div>

      {/* controls */}
      <div className="controls">
        <button className="ctrl" onClick={toggleSound} aria-label={soundOn ? 'Mute sound' : 'Play sound'}>
          <SoundIcon on={soundOn} />
        </button>
        <button className="ctrl" onClick={toggleFullscreen} aria-label="Toggle fullscreen">
          <FullscreenIcon />
        </button>
      </div>

      {/* scene title */}
      <div className="scene-title">
        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            initial={{ opacity: 0, y: 12, filter: 'blur(6px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -12, filter: 'blur(6px)' }}
            transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="scene-numeral">{current.numeral}</div>
            <div className="scene-name">{current.title}</div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* scroll hint */}
      <AnimatePresence>
        {!scrolled && (
          <motion.div
            className="scroll-hint"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.4, delay: 0.6 }}
          >
            <span>scroll to drift</span>
            <motion.div
              className="chevron"
              animate={{ y: [0, 7, 0], opacity: [0.4, 1, 0.4] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
