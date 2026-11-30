// Game sounds. Owner #4 (branch job-farm). Docs: docs/modules/farm-scene.md
//
// PLACEHOLDER MODE: sounds are SYNTHESIZED with the Web Audio API, so they work with
// zero asset files. To switch to real samples later, drop files in
// public/assets/sounds/<name>.wav and swap `play()` to sample playback (see docs/assets.md).
//
// Public API: play(name), isMuted(), setMuted(v), toggleMuted(), onMuteChange(fn),
//             startMusic(), stopMusic(). Mute is persisted in localStorage.

const STORE_KEY = 'farmfund.muted'
const listeners = new Set()

let ctx = null
let muted = readMuted()

function readMuted() {
  try {
    return localStorage.getItem(STORE_KEY) === '1'
  } catch {
    return false
  }
}

export function isMuted() {
  return muted
}

export function setMuted(value) {
  muted = !!value
  try {
    localStorage.setItem(STORE_KEY, muted ? '1' : '0')
  } catch {
    // ignore storage errors (private mode, etc.)
  }
  if (muted) stopMusic()
  else startMusic()
  listeners.forEach((fn) => fn(muted))
}

export function toggleMuted() {
  setMuted(!muted)
  return muted
}

export function onMuteChange(fn) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext
    if (!AC) return null
    ctx = new AC()
    loadSample('moo', '/assets/sounds/moo.ogg')   // real cow moo (CC BY-SA, see docs/assets.md)
    loadSample('oink', '/assets/sounds/oink.mp3') // pig oink (Attribution 3.0, soundbible.com/1220)
    loadSample('baa', '/assets/sounds/baa.mp3')   // sheep baa (Attribution 3.0, soundbible.com/1012)
    loadSample('cluck', '/assets/sounds/cluck.mp3') // hen cluck (Attribution 3.0, soundbible.com/1022)
    loadSample('death', '/assets/gore/sting.wav') // horror sting for the death cutscene (CC0)
  }
  // browsers start the context suspended until a user gesture
  if (ctx.state === 'suspended') ctx.resume()
  return ctx
}

// Real one-shot samples decoded into AudioBuffers; play() prefers them over the synth.
const samples = {}
function loadSample(name, url) {
  fetch(url)
    .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error('404'))))
    .then((data) => ctx.decodeAudioData(data))
    .then((buf) => {
      samples[name] = buf
    })
    .catch(() => {}) // keep the synth fallback if the file is missing/undecodable
}

// Browsers block audio until the AudioContext is resumed from a REAL user gesture.
// Our sounds play from a React effect (after the click), which is too detached, so
// we unlock on the first pointer/key event on the page — then every later sound works.
let unlocked = false
function unlock() {
  if (unlocked) return
  const ac = audio()
  if (!ac) return
  unlocked = true
  // a silent tick fully opens the context on stricter browsers
  const osc = ac.createOscillator()
  const gain = ac.createGain()
  gain.gain.value = 0
  osc.connect(gain).connect(ac.destination)
  osc.start()
  osc.stop(ac.currentTime + 0.01)
  startMusic() // begin the music loop now that we have a gesture (no-op if muted)
  window.removeEventListener('pointerdown', unlock)
  window.removeEventListener('keydown', unlock)
}
if (typeof window !== 'undefined') {
  window.addEventListener('pointerdown', unlock)
  window.addEventListener('keydown', unlock)
}

// name → { type, gain, notes: [frequencyHz, startOffsetSec, durationSec, glideToHz?][] }
// A 4th value glides the pitch from freq → glideToHz over the note (used for the "moo").
const VOICES = {
  coin: { type: 'square', gain: 0.22, notes: [[988, 0, 0.08], [1319, 0.08, 0.14]] },
  hurt: { type: 'sawtooth', gain: 0.2, notes: [[220, 0, 0.18], [150, 0.12, 0.24]] },
  power_up: { type: 'square', gain: 0.22, notes: [[523, 0, 0.09], [659, 0.09, 0.09], [784, 0.18, 0.16]] },
  moo: { type: 'triangle', gain: 0.2, notes: [[200, 0, 0.16, 168], [168, 0.15, 0.36, 120]] },
  oink: { type: 'sawtooth', gain: 0.18, notes: [[180, 0, 0.08, 130], [130, 0.07, 0.14, 100]] },
  baa: { type: 'triangle', gain: 0.2, notes: [[320, 0, 0.12, 280], [280, 0.11, 0.28, 240]] },
  cluck: { type: 'square', gain: 0.16, notes: [[900, 0, 0.05], [750, 0.05, 0.07], [850, 0.1, 0.05]] },
  click: { type: 'square', gain: 0.14, notes: [[660, 0, 0.05]] },
}

export function play(name) {
  if (muted) return
  const ac = audio()
  if (!ac) return
  // real sample wins over the synth voice when it has finished loading
  if (samples[name]) {
    const src = ac.createBufferSource()
    const gain = ac.createGain()
    gain.gain.value = 0.9
    src.buffer = samples[name]
    src.connect(gain).connect(ac.destination)
    src.start()
    return
  }
  const voice = VOICES[name]
  if (!voice) return
  const now = ac.currentTime
  for (const [freq, at, dur, glideTo] of voice.notes) {
    const osc = ac.createOscillator()
    const gain = ac.createGain()
    const start = now + at
    osc.type = voice.type
    osc.frequency.setValueAtTime(freq, start)
    if (glideTo) osc.frequency.linearRampToValueAtTime(glideTo, start + dur)
    // short attack ramp so low notes don't start with a "knock"/click
    gain.gain.setValueAtTime(0.0001, start)
    gain.gain.linearRampToValueAtTime(voice.gain, start + 0.015)
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur)
    osc.connect(gain).connect(ac.destination)
    osc.start(start)
    osc.stop(start + dur + 0.02)
  }
}

// --- Background music: the real music.wav loop (public/assets/sounds). Browsers block
// autoplay until a gesture, so it starts from unlock()/un-mute; the mute button stops it. ---
let music = null

export function startMusic() {
  if (muted) return
  if (!music) {
    // music_lite.wav = the pack's music.wav downsampled to mono 16kHz (~2MB).
    // The originals were 26MB/31MB float WAVs and froze the tab on first play.
    music = new Audio('/assets/sounds/music_lite.wav')
    music.loop = true
    music.volume = 0.3
  }
  music.play().catch(() => {}) // ignore autoplay rejection — retried on the next gesture
}

export function stopMusic() {
  if (music) music.pause()
}
