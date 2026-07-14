import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Experience from './experience/Experience'
import Overlay from './ui/Overlay'
import Loader from './ui/Loader'
import { startAudio } from './ui/audio'
import { setStarted } from './experience/store'

export default function App() {
  const [entered, setEntered] = useState(false)
  const [soundOn, setSoundOn] = useState(false)

  const handleEnter = () => {
    setEntered(true)
    setStarted(true)
    // the click is our gesture — begin the ambient soundscape
    startAudio()
    setSoundOn(true)
  }

  return (
    <div className="app">
      <Experience />

      <AnimatePresence>
        {entered && (
          <motion.div
            key="overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 2, delay: 0.4 }}
          >
            <Overlay soundOn={soundOn} setSoundOn={setSoundOn} />
          </motion.div>
        )}
      </AnimatePresence>

      <Loader entered={entered} onEnter={handleEnter} />
    </div>
  )
}
