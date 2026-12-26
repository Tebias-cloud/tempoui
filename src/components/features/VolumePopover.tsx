"use client"

import React from "react"
import {
  Volume2,
  Volume1,
  VolumeX,
  Waves,
  CloudRain,
  Disc3,
  type LucideIcon,
} from "lucide-react"
import { useTimerStore, type AmbientChannel } from "@/store/useTimerStore"
import {
  playStepSound,
  playToggleSound,
  syncAmbientAudio,
  unlockAudioContext,
} from "@/lib/audio"
import { cn } from "@/lib/utils"

const AMBIENT_CHANNELS: Array<{
  id: AmbientChannel
  label: string
  icon: LucideIcon
}> = [
  { id: "brownNoise", label: "Brown Noise", icon: Waves },
  { id: "rain", label: "Rain", icon: CloudRain },
  { id: "vinyl", label: "Vinyl", icon: Disc3 },
]

/**
 * Pure audio & soundscape mixer panel rendered inside NavigationDock's unified DockPopover.
 */
export const VolumePopover = React.memo(function VolumePopover() {
  const volume = useTimerStore((state) => state.volume)
  const isMuted = useTimerStore((state) => state.isMuted)
  const ambientMix = useTimerStore((state) => state.ambientMix)
  const setVolume = useTimerStore((state) => state.setVolume)
  const toggleMute = useTimerStore((state) => state.toggleMute)
  const setAmbientLevel = useTimerStore((state) => state.setAmbientLevel)

  const effectiveVolume = isMuted ? 0 : volume
  const volumePercent = Math.round(effectiveVolume * 100)
  const VolumeIcon =
    effectiveVolume === 0 ? VolumeX : effectiveVolume < 0.5 ? Volume1 : Volume2

  return (
    <div>
      {/* Master Volume */}
      <div className="flex items-center justify-between mb-1.5 sm:mb-2.5">
        <button
          type="button"
          data-autofocus="true"
          onClick={() => {
            unlockAudioContext()
            const willUnmute = isMuted
            toggleMute()
            syncAmbientAudio(true)
            if (willUnmute) {
              playToggleSound(true)
            }
          }}
          aria-label={isMuted ? "Unmute sound" : "Mute sound"}
          className="inline-flex min-h-[44px] sm:min-h-[32px] items-center gap-2 rounded-lg border border-transparent px-2 py-2 sm:py-1 text-xs font-medium text-text-primary transition-colors hover:border-border-subtle hover:bg-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-ring"
        >
          <VolumeIcon className="size-4 text-accent" />
          <span>{effectiveVolume === 0 ? "Muted" : "Master"}</span>
        </button>
        <span className="rounded-md bg-surface-card border border-border-subtle px-2 py-0.5 text-xs font-semibold tabular-nums text-text-secondary">
          {volumePercent}%
        </span>
      </div>

      <div className="py-1.5 sm:py-0">
        <input
          type="range"
          min={0}
          max={100}
          step={1}
          value={volumePercent}
          aria-label="Master volume"
          onChange={(e) => {
            unlockAudioContext()
            setVolume(Number(e.target.value) / 100)
            syncAmbientAudio(true)
          }}
          onPointerUp={() => {
            if (useTimerStore.getState().volume > 0) {
              playStepSound()
            }
          }}
          style={{ accentColor: "var(--accent)" }}
          className="h-2 sm:h-1.5 w-full cursor-pointer rounded-full bg-control-track outline-none focus-visible:ring-2 focus-visible:ring-accent-ring"
        />
      </div>

      {/* ASMR Ambient Mixer */}
      <div className="mt-3.5 sm:mt-4 pt-3.5 border-t border-border-subtle space-y-2 sm:space-y-3">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-text-muted">
          Ambient Soundscape
        </p>

        {AMBIENT_CHANNELS.map(({ id, label, icon: Icon }) => {
          const level = Math.round(ambientMix[id] * 100)
          const isActive = level > 0 && !isMuted && volume > 0
          return (
            <div key={id} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <button
                  type="button"
                  onClick={() => {
                    unlockAudioContext()
                    const nextLevel = level > 0 ? 0 : 0.35
                    setAmbientLevel(id, nextLevel)
                    syncAmbientAudio(true)
                    playToggleSound(nextLevel > 0)
                  }}
                  className="inline-flex min-h-[44px] sm:min-h-[26px] items-center gap-2 pr-2 text-text-secondary hover:text-text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-ring rounded"
                >
                  <Icon
                    className={cn(
                      "size-3.5 transition-colors",
                      isActive ? "text-accent" : "text-text-muted"
                    )}
                  />
                  <span className={cn(isActive && "text-text-primary font-medium")}>
                    {label}
                  </span>
                </button>
                <span className="text-[11px] tabular-nums text-text-muted">
                  {level}%
                </span>
              </div>

              <div className="py-1 sm:py-0">
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={level}
                  aria-label={`${label} volume`}
                  onChange={(e) => {
                    unlockAudioContext()
                    setAmbientLevel(id, Number(e.target.value) / 100)
                    syncAmbientAudio(true)
                  }}
                  style={{ accentColor: "var(--accent)" }}
                  className="h-1.5 sm:h-1 w-full cursor-pointer rounded-full bg-control-track outline-none focus-visible:ring-2 focus-visible:ring-accent-ring"
                />
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
})
VolumePopover.displayName = "VolumePopover"
