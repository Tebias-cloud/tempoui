type WebkitWindow = Window & {
  webkitAudioContext?: typeof AudioContext
}

let sharedContext: AudioContext | null = null
let audioUnlocked = false
let listenersRegistered = false

export function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null
  if (sharedContext) return sharedContext

  const AudioContextClass =
    window.AudioContext || (window as WebkitWindow).webkitAudioContext
  if (!AudioContextClass) return null

  try {
    sharedContext = new AudioContextClass()
    return sharedContext
  } catch {
    return null
  }
}

export function isAudioContextUnlocked(): boolean {
  return audioUnlocked
}

/**
 * Unlocks Web Audio API playback on iOS/Safari by creating/resuming the shared
 * AudioContext and triggering a 1-sample silent buffer inside a user gesture.
 */
export function unlockAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null

  const ctx = getAudioContext()
  if (!ctx) return null

  if (ctx.state === "suspended") {
    void ctx.resume().catch(() => {
      // Ignore resume rejections outside a direct user gesture
    })
  }

  if (!audioUnlocked) {
    try {
      const silentBuffer = ctx.createBuffer(1, 1, 22050)
      const source = ctx.createBufferSource()
      source.buffer = silentBuffer
      source.connect(ctx.destination)
      source.start(0)
      audioUnlocked = true
    } catch {
      // Retry on next user gesture
    }
  }

  return ctx
}

export function registerAudioUnlockListeners(): () => void {
  if (typeof window === "undefined" || listenersRegistered) {
    return () => {}
  }

  listenersRegistered = true

  const handleFirstInteraction = () => {
    const ctx = unlockAudioContext()
    if (ctx && ctx.state === "running" && audioUnlocked) {
      cleanup()
    }
  }

  const cleanup = () => {
    window.removeEventListener("pointerdown", handleFirstInteraction)
    window.removeEventListener("touchstart", handleFirstInteraction)
    window.removeEventListener("touchend", handleFirstInteraction)
    window.removeEventListener("click", handleFirstInteraction)
    window.removeEventListener("keydown", handleFirstInteraction)
    listenersRegistered = false
  }

  window.addEventListener("pointerdown", handleFirstInteraction, { passive: true })
  window.addEventListener("touchstart", handleFirstInteraction, { passive: true })
  window.addEventListener("touchend", handleFirstInteraction, { passive: true })
  window.addEventListener("click", handleFirstInteraction, { passive: true })
  window.addEventListener("keydown", handleFirstInteraction, { passive: true })

  return cleanup
}
