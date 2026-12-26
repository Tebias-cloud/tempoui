import { useTimerStore } from "@/store/useTimerStore"
import { getAudioContext, unlockAudioContext } from "./context"

const PITCH_VARIANCE = 0.04 // ±4% organic pitch variation
const BOWL_ALARM_URL = "/sounds/bowl.mp3"

let cachedClickNoiseBuffer: AudioBuffer | null = null
let bowlBuffer: AudioBuffer | null = null
let bowlLoadStatus: "idle" | "loading" | "ready" | "unavailable" = "idle"
let bowlLoadPromise: Promise<AudioBuffer | null> | null = null

function jitter(baseFreq: number): number {
  const factor = 1 + (Math.random() * 2 - 1) * PITCH_VARIANCE
  return baseFreq * factor
}

function getEffectiveMasterGain(): number {
  const { volume, isMuted } = useTimerStore.getState()
  if (isMuted || volume <= 0) return 0
  return Math.min(1, Math.max(0, volume))
}

function getShortNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (cachedClickNoiseBuffer && cachedClickNoiseBuffer.sampleRate === ctx.sampleRate) {
    return cachedClickNoiseBuffer
  }
  const length = Math.floor(ctx.sampleRate * 0.03)
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < length; i++) {
    const env = Math.exp(-i / (length * 0.22))
    data[i] = (Math.random() * 2 - 1) * env
  }
  cachedClickNoiseBuffer = buffer
  return buffer
}

function loadBowlBuffer(ctx: AudioContext): Promise<AudioBuffer | null> {
  if (bowlLoadStatus === "ready" && bowlBuffer) {
    return Promise.resolve(bowlBuffer)
  }
  if (bowlLoadStatus === "unavailable") {
    return Promise.resolve(null)
  }
  if (bowlLoadPromise) {
    return bowlLoadPromise
  }

  bowlLoadStatus = "loading"
  bowlLoadPromise = fetch(BOWL_ALARM_URL)
    .then((response) => {
      if (!response.ok) throw new Error("missing-bowl-alarm")
      const contentType = response.headers.get("content-type") ?? ""
      if (contentType.includes("text/html")) throw new Error("not-audio")
      return response.arrayBuffer()
    })
    .then((arrayBuffer) => ctx.decodeAudioData(arrayBuffer.slice(0)))
    .then((decoded) => {
      bowlBuffer = decoded
      bowlLoadStatus = "ready"
      return decoded
    })
    .catch(() => {
      bowlLoadStatus = "unavailable"
      return null
    })

  return bowlLoadPromise
}

/**
 * Preloads and decodes /sounds/bowl.mp3 after user interaction so it plays
 * reliably at cycle end without autoplay restrictions on iOS/Safari.
 */
export function preloadAlarmSound(): void {
  if (typeof window === "undefined") return
  const ctx = getAudioContext()
  if (!ctx) return
  void loadBowlBuffer(ctx)
}

function runWithUnlockedContext(
  callback: (ctx: AudioContext, masterGain: number) => void
): void {
  if (typeof window === "undefined") return
  const masterGain = getEffectiveMasterGain()
  if (masterGain <= 0) return

  const ctx = unlockAudioContext()
  if (!ctx) return

  // Ensure real bowl alarm is warm in memory on first interaction
  if (bowlLoadStatus === "idle") {
    void loadBowlBuffer(ctx)
  }

  if (ctx.state === "suspended") {
    void ctx
      .resume()
      .then(() => callback(ctx, masterGain))
      .catch(() => {})
  } else {
    callback(ctx, masterGain)
  }
}

/**
 * Tactile watch-crown / muted wooden detent tick for steppers, mode buttons, and intentional clicks (±4% pitch).
 */
export function playStepSound(): void {
  runWithUnlockedContext((ctx, master) => {
    const now = ctx.currentTime

    // Warm resonant body
    const osc = ctx.createOscillator()
    const bodyGain = ctx.createGain()
    osc.type = "triangle"
    const startFreq = jitter(460)
    osc.frequency.setValueAtTime(startFreq, now)
    osc.frequency.exponentialRampToValueAtTime(startFreq * 0.48, now + 0.032)

    bodyGain.gain.setValueAtTime(0.0001, now)
    bodyGain.gain.linearRampToValueAtTime(master * 0.14, now + 0.003)
    bodyGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.038)

    osc.connect(bodyGain)
    bodyGain.connect(ctx.destination)
    osc.start(now)
    osc.stop(now + 0.042)

    // Soft tactile transient
    const noise = ctx.createBufferSource()
    const filter = ctx.createBiquadFilter()
    const clickGain = ctx.createGain()
    noise.buffer = getShortNoiseBuffer(ctx)
    filter.type = "bandpass"
    filter.frequency.setValueAtTime(jitter(2100), now)
    filter.Q.setValueAtTime(1.8, now)

    clickGain.gain.setValueAtTime(master * 0.08, now)
    clickGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.018)

    noise.connect(filter)
    filter.connect(clickGain)
    clickGain.connect(ctx.destination)
    noise.start(now)
    noise.stop(now + 0.022)
  })
}

/**
 * Damped mechanical switch foley for toggles (±4% pitch).
 */
export function playToggleSound(isOn = true): void {
  runWithUnlockedContext((ctx, master) => {
    const now = ctx.currentTime

    const osc = ctx.createOscillator()
    const filter = ctx.createBiquadFilter()
    const gain = ctx.createGain()

    osc.type = "sine"
    const f1 = jitter(isOn ? 360 : 440)
    const f2 = jitter(isOn ? 560 : 270)
    osc.frequency.setValueAtTime(f1, now)
    osc.frequency.exponentialRampToValueAtTime(f2, now + 0.045)

    filter.type = "lowpass"
    filter.frequency.setValueAtTime(jitter(1400), now)

    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.linearRampToValueAtTime(master * 0.16, now + 0.005)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.068)

    osc.connect(filter)
    filter.connect(gain)
    gain.connect(ctx.destination)
    osc.start(now)
    osc.stop(now + 0.075)

    const noise = ctx.createBufferSource()
    const noiseFilter = ctx.createBiquadFilter()
    const noiseGain = ctx.createGain()
    noise.buffer = getShortNoiseBuffer(ctx)
    noiseFilter.type = "bandpass"
    noiseFilter.frequency.setValueAtTime(jitter(isOn ? 2400 : 1500), now)
    noiseFilter.Q.setValueAtTime(2.0, now)

    noiseGain.gain.setValueAtTime(master * 0.075, now)
    noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.016)

    noise.connect(noiseFilter)
    noiseFilter.connect(noiseGain)
    noiseGain.connect(ctx.destination)
    noise.start(now)
    noise.stop(now + 0.02)
  })
}

/**
 * Warm ascending harmonic cue when starting a session (±4% pitch).
 */
export function playStartSound(): void {
  runWithUnlockedContext((ctx, master) => {
    const now = ctx.currentTime
    const root = jitter(330)
    const notes = [
      { freq: root, delay: 0, peak: 0.14, decay: 0.32 },
      { freq: root * 1.498, delay: 0.055, peak: 0.12, decay: 0.44 },
    ]

    for (const note of notes) {
      const t0 = now + note.delay
      const osc = ctx.createOscillator()
      const filter = ctx.createBiquadFilter()
      const gain = ctx.createGain()

      osc.type = "sine"
      osc.frequency.setValueAtTime(note.freq, t0)

      filter.type = "lowpass"
      filter.frequency.setValueAtTime(1600, t0)

      gain.gain.setValueAtTime(0.0001, t0)
      gain.gain.linearRampToValueAtTime(master * note.peak, t0 + 0.016)
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + note.decay)

      osc.connect(filter)
      filter.connect(gain)
      gain.connect(ctx.destination)
      osc.start(t0)
      osc.stop(t0 + note.decay + 0.03)
    }
  })
}

/**
 * Soft muffled downward tap when pausing the timer (±4% pitch).
 */
export function playPauseSound(): void {
  runWithUnlockedContext((ctx, master) => {
    const now = ctx.currentTime
    const startFreq = jitter(370)

    const osc = ctx.createOscillator()
    const filter = ctx.createBiquadFilter()
    const gain = ctx.createGain()

    osc.type = "sine"
    osc.frequency.setValueAtTime(startFreq, now)
    osc.frequency.exponentialRampToValueAtTime(startFreq * 0.72, now + 0.14)

    filter.type = "lowpass"
    filter.frequency.setValueAtTime(900, now)
    filter.frequency.exponentialRampToValueAtTime(320, now + 0.16)

    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.linearRampToValueAtTime(master * 0.13, now + 0.01)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.2)

    osc.connect(filter)
    filter.connect(gain)
    gain.connect(ctx.destination)
    osc.start(now)
    osc.stop(now + 0.22)
  })
}

/**
 * Synthesized Tibetan singing bowl fallback used only if /sounds/bowl.mp3 fails to load.
 */
function playSynthesizedSingingBowl(ctx: AudioContext, master: number): void {
  const now = ctx.currentTime
  const fundamental = jitter(216)

  const masterOut = ctx.createGain()
  const warmFilter = ctx.createBiquadFilter()
  warmFilter.type = "lowpass"
  warmFilter.frequency.setValueAtTime(3200, now)
  warmFilter.frequency.exponentialRampToValueAtTime(1100, now + 4.4)

  masterOut.gain.setValueAtTime(master * 0.42, now)
  warmFilter.connect(masterOut)
  masterOut.connect(ctx.destination)

  const partials: Array<{
    freq: number
    amp: number
    attack: number
    decay: number
  }> = [
    { freq: fundamental, amp: 0.42, attack: 0.045, decay: 4.5 },
    { freq: fundamental + 1.15, amp: 0.24, attack: 0.06, decay: 4.3 },
    { freq: fundamental * 2.756, amp: 0.2, attack: 0.03, decay: 3.3 },
    { freq: fundamental * 2.756 - 1.4, amp: 0.11, attack: 0.04, decay: 3.1 },
    { freq: fundamental * 5.404, amp: 0.08, attack: 0.02, decay: 2.0 },
    { freq: fundamental * 8.93, amp: 0.035, attack: 0.015, decay: 1.1 },
  ]

  for (const p of partials) {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = "sine"
    osc.frequency.setValueAtTime(p.freq, now)

    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.linearRampToValueAtTime(p.amp, now + p.attack)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + p.decay)

    osc.connect(gain)
    gain.connect(warmFilter)
    osc.start(now)
    osc.stop(now + p.decay + 0.06)
  }

  const strike = ctx.createBufferSource()
  const strikeFilter = ctx.createBiquadFilter()
  const strikeGain = ctx.createGain()
  strike.buffer = getShortNoiseBuffer(ctx)
  strikeFilter.type = "lowpass"
  strikeFilter.frequency.setValueAtTime(750, now)

  strikeGain.gain.setValueAtTime(0.0001, now)
  strikeGain.gain.linearRampToValueAtTime(0.14, now + 0.008)
  strikeGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.035)

  strike.connect(strikeFilter)
  strikeFilter.connect(strikeGain)
  strikeGain.connect(warmFilter)
  strike.start(now)
  strike.stop(now + 0.04)
}

/**
 * Plays the real /sounds/bowl.mp3 singing bowl sample via unlocked Web Audio API,
 * falling back to the synthesized singing bowl only if the MP3 cannot be loaded.
 */
export function playAlarmSound(): void {
  runWithUnlockedContext((ctx, master) => {
    const playDecodedBuffer = (buffer: AudioBuffer | null) => {
      if (!buffer) {
        playSynthesizedSingingBowl(ctx, master)
        return
      }
      try {
        const source = ctx.createBufferSource()
        const gain = ctx.createGain()
        source.buffer = buffer
        // /sounds/bowl.mp3 peaks at ~0.069 (-23 dBFS); makeup gain 4.8x brings peak to ~0.33 cleanly
        gain.gain.setValueAtTime(master * 4.8, ctx.currentTime)
        source.connect(gain)
        gain.connect(ctx.destination)
        source.start(0)
      } catch {
        playSynthesizedSingingBowl(ctx, master)
      }
    }

    if (bowlLoadStatus === "ready" && bowlBuffer) {
      playDecodedBuffer(bowlBuffer)
    } else {
      void loadBowlBuffer(ctx).then(playDecodedBuffer)
    }
  })
}
