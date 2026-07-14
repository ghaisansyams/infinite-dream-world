// A gentle, generative ambient soundscape synthesized with the Web Audio API
// — no audio files required. A soft evolving pad plus occasional distant
// chimes, kept very quiet so it sits under the visuals.

let ctx = null
let master = null
let running = false
let chimeTimer = null

const PENTATONIC = [220.0, 261.63, 293.66, 329.63, 392.0, 440.0, 523.25]

function ensureContext() {
  if (ctx) return
  const AC = window.AudioContext || window.webkitAudioContext
  ctx = new AC()
  master = ctx.createGain()
  master.gain.value = 0
  master.connect(ctx.destination)
}

function startPad() {
  // three detuned voices through a slow low-pass = a warm breathing chord
  const filter = ctx.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.value = 700
  filter.Q.value = 0.6
  filter.connect(master)

  const roots = [110, 164.81, 220]
  roots.forEach((f, i) => {
    const osc = ctx.createOscillator()
    osc.type = i === 2 ? 'triangle' : 'sine'
    osc.frequency.value = f
    osc.detune.value = (i - 1) * 6

    const g = ctx.createGain()
    g.gain.value = 0.12 / (i + 1)
    osc.connect(g).connect(filter)
    osc.start()

    // slow amplitude LFO so the pad "breathes"
    const lfo = ctx.createOscillator()
    lfo.frequency.value = 0.05 + i * 0.03
    const lfoGain = ctx.createGain()
    lfoGain.gain.value = 0.05
    lfo.connect(lfoGain).connect(g.gain)
    lfo.start()
  })

  // slow filter sweep for movement
  const sweep = ctx.createOscillator()
  sweep.frequency.value = 0.02
  const sweepGain = ctx.createGain()
  sweepGain.gain.value = 300
  sweep.connect(sweepGain).connect(filter.frequency)
  sweep.start()
}

function chime() {
  if (!running || !ctx) return
  const note = PENTATONIC[Math.floor(Math.random() * PENTATONIC.length)] * 2
  const osc = ctx.createOscillator()
  osc.type = 'sine'
  osc.frequency.value = note
  const g = ctx.createGain()
  const now = ctx.currentTime
  g.gain.setValueAtTime(0.0001, now)
  g.gain.exponentialRampToValueAtTime(0.06, now + 0.05)
  g.gain.exponentialRampToValueAtTime(0.0001, now + 3.5)
  osc.connect(g).connect(master)
  osc.start(now)
  osc.stop(now + 3.6)

  chimeTimer = setTimeout(chime, 4000 + Math.random() * 7000)
}

export async function startAudio() {
  ensureContext()
  if (ctx.state === 'suspended') await ctx.resume()
  if (!running) {
    running = true
    startPad()
    chimeTimer = setTimeout(chime, 2500)
  }
  // fade in
  const now = ctx.currentTime
  master.gain.cancelScheduledValues(now)
  master.gain.setValueAtTime(master.gain.value, now)
  master.gain.linearRampToValueAtTime(0.5, now + 3)
}

export function stopAudio() {
  if (!ctx || !master) return
  const now = ctx.currentTime
  master.gain.cancelScheduledValues(now)
  master.gain.setValueAtTime(master.gain.value, now)
  master.gain.linearRampToValueAtTime(0.0, now + 1.2)
}

export function isAudioOn() {
  return running && master && master.gain.value > 0.01
}
