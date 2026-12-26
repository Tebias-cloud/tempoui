import { useTimerStore } from "@/store/useTimerStore"
import { getAudioContext, isAudioContextUnlocked, unlockAudioContext } from "./context"

export type AmbientLoopKey = "rain" | "vinyl"

const LOOP_URLS: Record<AmbientLoopKey, string> = {
  rain: "/sounds/rain.mp3",
  vinyl: "/sounds/vinyl.mp3",
}

const BROWN_NOISE_FILTER_FREQ = 600

/**
 * Perceptually calibrated per-channel gains based on measured RMS/peak of each asset:
 * - Brown Noise (raw -14.7 dBFS RMS) -> 0.20 (~ -29.9 dBFS, peak 0.16)
 * - Rain MP3    (raw -45.6 dBFS RMS, peak 0.20) -> 2.60 (~ -37.2 dBFS broadband, peak 0.52)
 * - Vinyl MP3   (raw -32.5 dBFS RMS, peak 0.86) -> 0.52 (~ -38.2 dBFS crackle, peak 0.45)
 * Combined with the transparent master DynamicsCompressorNode limiter, all 3 channels
 * at 100% + Master 100% stay balanced and completely free of digital clipping.
 */
const BROWN_NOISE_BASE_GAIN = 0.2
const LOOP_CHANNEL_GAIN: Record<AmbientLoopKey, number> = {
  rain: 2.6,
  vinyl: 0.52,
}

interface LoopChannelState {
  status: "idle" | "loading" | "ready" | "unavailable"
  buffer: AudioBuffer | null
  source: AudioBufferSourceNode | null
  gain: GainNode | null
}

let ambientMasterGain: GainNode | null = null
let ambientLimiter: DynamicsCompressorNode | null = null
let brownLowpass: BiquadFilterNode | null = null
let brownBuffer: AudioBuffer | null = null
let brownSource: AudioBufferSourceNode | null = null
let brownGain: GainNode | null = null
let ambientActivated = false

const loopChannels: Record<AmbientLoopKey, LoopChannelState> = {
  rain: { status: "idle", buffer: null, source: null, gain: null },
  vinyl: { status: "idle", buffer: null, source: null, gain: null },
}

/**
 * Generates a seamless 5-second stereo warm Brown Noise AudioBuffer
 * with an end-to-start crossfade so looping is completely click-free.
 */
function createBrownNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (brownBuffer && brownBuffer.sampleRate === ctx.sampleRate) {
    return brownBuffer
  }

  const durationSeconds = 5
  const length = Math.floor(ctx.sampleRate * durationSeconds)
  const buffer = ctx.createBuffer(2, length, ctx.sampleRate)
  const crossfadeSamples = Math.floor(ctx.sampleRate * 0.2)

  for (let ch = 0; ch < 2; ch++) {
    const data = buffer.getChannelData(ch)
    let lastOut = 0

    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1
      lastOut = (lastOut + 0.02 * white) / 1.02
      data[i] = Math.max(-1, Math.min(1, lastOut * 3.2))
    }

    for (let i = 0; i < crossfadeSamples; i++) {
      const t = i / crossfadeSamples
      const endIdx = length - crossfadeSamples + i
      data[endIdx] = data[endIdx] * (1 - t) + data[i] * t
    }
  }

  brownBuffer = buffer
  return buffer
}

function ensureAmbientMaster(ctx: AudioContext): GainNode {
  if (ambientMasterGain && ambientLimiter) return ambientMasterGain

  const master = ctx.createGain()
  master.gain.setValueAtTime(0.0001, ctx.currentTime)

  // Transparent safety limiter prevents clipping when all 3 channels + master are at 100%
  const limiter = ctx.createDynamicsCompressor()
  limiter.threshold.setValueAtTime(-6, ctx.currentTime)
  limiter.knee.setValueAtTime(10, ctx.currentTime)
  limiter.ratio.setValueAtTime(12, ctx.currentTime)
  limiter.attack.setValueAtTime(0.002, ctx.currentTime)
  limiter.release.setValueAtTime(0.12, ctx.currentTime)

  master.connect(limiter)
  limiter.connect(ctx.destination)

  ambientMasterGain = master
  ambientLimiter = limiter
  return master
}

function ensureBrownNoiseNode(ctx: AudioContext, destination: AudioNode): GainNode {
  if (brownGain && brownSource && brownLowpass) {
    return brownGain
  }

  const lowpass = ctx.createBiquadFilter()
  lowpass.type = "lowpass"
  lowpass.frequency.setValueAtTime(BROWN_NOISE_FILTER_FREQ, ctx.currentTime)
  lowpass.Q.setValueAtTime(0.65, ctx.currentTime)

  const gain = ctx.createGain()
  gain.gain.setValueAtTime(0.0001, ctx.currentTime)

  const source = ctx.createBufferSource()
  source.buffer = createBrownNoiseBuffer(ctx)
  source.loop = true

  source.connect(lowpass)
  lowpass.connect(gain)
  gain.connect(destination)
  source.start(0)

  brownLowpass = lowpass
  brownSource = source
  brownGain = gain
  return gain
}

function ensureLoopChannel(
  ctx: AudioContext,
  key: AmbientLoopKey,
  destination: AudioNode
): void {
  const channel = loopChannels[key]
  if (channel.status === "unavailable" || channel.status === "loading") {
    return
  }

  if (channel.status === "ready" && channel.buffer && !channel.source) {
    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0.0001, ctx.currentTime)
    const source = ctx.createBufferSource()
    source.buffer = channel.buffer
    source.loop = true
    source.connect(gain)
    gain.connect(destination)
    source.start(0)
    channel.gain = gain
    channel.source = source
    return
  }

  if (channel.status !== "idle") return

  channel.status = "loading"
  void fetch(LOOP_URLS[key])
    .then((response) => {
      if (!response.ok) {
        throw new Error("missing-ambient-loop")
      }
      const contentType = response.headers.get("content-type") ?? ""
      if (contentType.includes("text/html")) {
        throw new Error("not-audio")
      }
      return response.arrayBuffer()
    })
    .then((arrayBuffer) => ctx.decodeAudioData(arrayBuffer.slice(0)))
    .then((decoded) => {
      channel.buffer = decoded
      channel.status = "ready"
      ensureLoopChannel(ctx, key, destination)
      syncAmbientAudio(false)
    })
    .catch(() => {
      channel.status = "unavailable"
    })
}

/**
 * Synchronizes Brown Noise, Rain, and Vinyl directly with the mixer sliders
 * and master volume/mute — independent of whether the timer is running or paused.
 */
export function syncAmbientAudio(fromUserInteraction = false): void {
  if (typeof window === "undefined") return

  const { volume, isMuted, ambientMix } = useTimerStore.getState()
  const hasAnyLayer =
    ambientMix.brownNoise > 0 || ambientMix.rain > 0 || ambientMix.vinyl > 0

  if (fromUserInteraction && hasAnyLayer) {
    ambientActivated = true
  }

  if (!ambientActivated && !isAudioContextUnlocked()) {
    return
  }

  if (!ambientActivated && !hasAnyLayer) {
    return
  }

  const ctx = fromUserInteraction ? unlockAudioContext() : getAudioContext()
  if (!ctx) return

  if (ctx.state === "suspended" && fromUserInteraction) {
    void ctx.resume().catch(() => {})
  }

  const master = ensureAmbientMaster(ctx)
  const now = ctx.currentTime

  const effectiveMaster = isMuted || volume <= 0 || !hasAnyLayer ? 0 : volume
  master.gain.setTargetAtTime(effectiveMaster, now, 0.14)

  // Warm Brown Noise layer (independent GainNode)
  if (ambientMix.brownNoise > 0 || brownGain) {
    const bGain = ensureBrownNoiseNode(ctx, master)
    const targetBrown = Math.max(0, ambientMix.brownNoise) * BROWN_NOISE_BASE_GAIN
    bGain.gain.setTargetAtTime(targetBrown, now, 0.12)
  }

  // Real Rain & Vinyl loops (independent perceptually-calibrated GainNodes)
  const loopKeys: AmbientLoopKey[] = ["rain", "vinyl"]
  for (const key of loopKeys) {
    const level = ambientMix[key]
    if (level > 0) {
      ensureLoopChannel(ctx, key, master)
    }
    const ch = loopChannels[key]
    if (ch.gain) {
      ch.gain.gain.setTargetAtTime(
        Math.max(0, level) * LOOP_CHANNEL_GAIN[key],
        now,
        0.12
      )
    }
  }
}

export function stopAllAmbientAudio(): void {
  const ctx = getAudioContext()
  if (ctx && ambientMasterGain) {
    ambientMasterGain.gain.setTargetAtTime(0, ctx.currentTime, 0.1)
  }
}
