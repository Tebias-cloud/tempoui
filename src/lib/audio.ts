import { useTimerStore } from "@/store/useTimerStore"

type SoundKey = "click" | "alarm"

const SOUND_URLS: Record<SoundKey, string> = {
  click: "/sounds/click.mp3",
  alarm: "/sounds/alarm.mp3",
}

const SOUND_GAIN_SCALE: Record<SoundKey, number> = {
  click: 0.45,
  alarm: 1,
}

type WebkitWindow = Window & {
  webkitAudioContext?: typeof AudioContext
}

let audioContext: AudioContext | null = null
let isAudioUnlocked = false
let listenersRegistered = false
const bufferCache = new Map<SoundKey, AudioBuffer>()
const loadingPromises = new Map<SoundKey, Promise<AudioBuffer | null>>()

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null
  if (audioContext) return audioContext

  const AudioContextClass =
    window.AudioContext || (window as WebkitWindow).webkitAudioContext
  if (!AudioContextClass) return null

  try {
    audioContext = new AudioContextClass()
    return audioContext
  } catch {
    return null
  }
}

async function loadSoundBuffer(key: SoundKey): Promise<AudioBuffer | null> {
  const existing = bufferCache.get(key)
  if (existing) return existing

  const inFlight = loadingPromises.get(key)
  if (inFlight) return inFlight

  const ctx = getAudioContext()
  if (!ctx) return null

  const promise = fetch(SOUND_URLS[key])
    .then((response) => {
      if (!response.ok) throw new Error(`Failed to fetch ${SOUND_URLS[key]}`)
      return response.arrayBuffer()
    })
    .then((arrayBuffer) => ctx.decodeAudioData(arrayBuffer.slice(0)))
    .then((decoded) => {
      bufferCache.set(key, decoded)
      loadingPromises.delete(key)
      return decoded
    })
    .catch(() => {
      loadingPromises.delete(key)
      return null
    })

  loadingPromises.set(key, promise)
  return promise
}

function playFallbackHtmlAudio(key: SoundKey, gain: number): void {
  if (typeof window === "undefined") return
  try {
    const audio = new Audio(SOUND_URLS[key])
    audio.volume = Math.min(1, Math.max(0, gain))
    void audio.play().catch(() => {
      // Ignore autoplay rejections if fallback cannot play
    })
  } catch {
    // Ignore audio initialization errors
  }
}

/**
 * Unlocks Web Audio API playback on iOS/Safari by creating/resuming the shared
 * AudioContext and playing a silent 1-sample buffer inside a user gesture.
 * Also preloads click and alarm audio buffers so alarm.mp3 plays reliably
 * from timer callbacks without autoplay restrictions.
 */
export function unlockAudioContext(): void {
  if (typeof window === "undefined") return

  const ctx = getAudioContext()
  if (!ctx) return

  if (ctx.state === "suspended") {
    void ctx.resume().catch(() => {
      // Ignore resume errors outside a user gesture
    })
  }

  if (!isAudioUnlocked) {
    try {
      const silentBuffer = ctx.createBuffer(1, 1, 22050)
      const source = ctx.createBufferSource()
      source.buffer = silentBuffer
      source.connect(ctx.destination)
      source.start(0)
      isAudioUnlocked = true
    } catch {
      // Will retry on next user gesture
    }
  }

  // Preload and decode both audio files in the background
  void loadSoundBuffer("click")
  void loadSoundBuffer("alarm")
}

export function registerAudioUnlockListeners(): () => void {
  if (typeof window === "undefined" || listenersRegistered) {
    return () => {}
  }

  listenersRegistered = true

  const handleFirstInteraction = () => {
    unlockAudioContext()
    if (audioContext && audioContext.state === "running" && isAudioUnlocked) {
      cleanup()
    }
  }

  const cleanup = () => {
    window.removeEventListener("pointerdown", handleFirstInteraction)
    window.removeEventListener("touchstart", handleFirstInteraction)
    window.removeEventListener("keydown", handleFirstInteraction)
    listenersRegistered = false
  }

  window.addEventListener("pointerdown", handleFirstInteraction, { passive: true })
  window.addEventListener("touchstart", handleFirstInteraction, { passive: true })
  window.addEventListener("keydown", handleFirstInteraction, { passive: true })

  return cleanup
}

export function playAppSound(key: SoundKey): void {
  if (typeof window === "undefined") return

  const { volume, isMuted } = useTimerStore.getState()
  if (isMuted || volume <= 0) return

  const effectiveGain = Math.min(1, Math.max(0, volume * SOUND_GAIN_SCALE[key]))
  if (effectiveGain <= 0) return

  const ctx = getAudioContext()
  if (!ctx) {
    playFallbackHtmlAudio(key, effectiveGain)
    return
  }

  const triggerBuffer = (buffer: AudioBuffer | null) => {
    if (!buffer) {
      playFallbackHtmlAudio(key, effectiveGain)
      return
    }

    try {
      const source = ctx.createBufferSource()
      const gainNode = ctx.createGain()
      source.buffer = buffer
      gainNode.gain.setValueAtTime(effectiveGain, ctx.currentTime)
      source.connect(gainNode)
      gainNode.connect(ctx.destination)
      source.start(0)
    } catch {
      playFallbackHtmlAudio(key, effectiveGain)
    }
  }

  const playWhenReady = () => {
    const cached = bufferCache.get(key)
    if (cached) {
      triggerBuffer(cached)
    } else {
      void loadSoundBuffer(key).then(triggerBuffer)
    }
  }

  if (ctx.state === "suspended") {
    void ctx
      .resume()
      .then(playWhenReady)
      .catch(() => playFallbackHtmlAudio(key, effectiveGain))
  } else {
    playWhenReady()
  }
}

export function playClickSound(): void {
  unlockAudioContext()
  playAppSound("click")
}

export function playAlarmSound(): void {
  playAppSound("alarm")
}
