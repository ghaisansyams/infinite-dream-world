import { PAGES } from './atmosphere'

// Minimal external store so the DOM overlay can react to the in-canvas
// scroll offset without forcing React re-renders every frame.
const state = { offset: 0, scene: 0, started: false }
const listeners = new Set()

export function setOffset(offset) {
  state.offset = offset
  const scene = Math.min(PAGES - 1, Math.max(0, Math.round(offset * (PAGES - 1))))
  if (scene !== state.scene) {
    state.scene = scene
    emit()
  }
}

export function setStarted(v) {
  if (state.started !== v) {
    state.started = v
    emit()
  }
}

function emit() {
  for (const l of listeners) l()
}

export function subscribe(cb) {
  listeners.add(cb)
  return () => listeners.delete(cb)
}

export function getSnapshot() {
  return state.scene
}

export function getStarted() {
  return state.started
}
