"use client"

import React from "react"
import { motion } from "framer-motion"
import { Volume2, Volume1, VolumeX } from "lucide-react"
import { useTimerStore } from "@/store/useTimerStore"
import { usePerformanceMode } from "@/hooks/usePerformanceMode"
import { getThemeAccent } from "@/lib/theme"
import { playClickSound, unlockAudioContext } from "@/lib/audio"
import { cn } from "@/lib/utils"

export const VolumePopover = React.memo(function VolumePopover() {
  const theme = useTimerStore((state) => state.theme)
  const isDark = useTimerStore((state) => state.isDark)
  const volume = useTimerStore((state) => state.volume)
  const isMuted = useTimerStore((state) => state.isMuted)
  const setVolume = useTimerStore((state) => state.setVolume)
  const toggleMute = useTimerStore((state) => state.toggleMute)
  const { isPerformanceMode } = usePerformanceMode()

  const effectiveVolume = isMuted ? 0 : volume
  const volumePercent = Math.round(effectiveVolume * 100)
  const accent = getThemeAccent(theme)
  const VolumeIcon =
    effectiveVolume === 0 ? VolumeX : effectiveVolume < 0.5 ? Volume1 : Volume2

  return (
    <motion.div
      initial={isPerformanceMode ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={isPerformanceMode ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.96 }}
      transition={{ duration: isPerformanceMode ? 0.1 : 0.18, ease: "easeOut" }}
      className={cn(
        "absolute bottom-full left-1/2 -translate-x-1/2 mb-3 w-64 rounded-2xl border p-3.5 shadow-lg will-change-transform",
        isDark
          ? isPerformanceMode
            ? "border-white/12 bg-zinc-950/95 text-white"
            : "border-white/10 bg-zinc-950/88 backdrop-blur-md text-white"
          : isPerformanceMode
            ? "border-slate-200 bg-white/95 text-slate-900"
            : "border-white/80 bg-white/90 backdrop-blur-md text-slate-900"
      )}
    >
      <div className="flex items-center justify-between mb-2.5">
        <button
          type="button"
          onClick={() => {
            unlockAudioContext()
            toggleMute()
            if (isMuted) {
              playClickSound()
            }
          }}
          aria-label={isMuted ? "Unmute sound" : "Mute sound"}
          className={cn(
            "inline-flex items-center gap-2 rounded-lg px-2 py-1 text-xs font-medium transition-colors",
            isDark
              ? "hover:bg-white/10 text-white/90"
              : "hover:bg-slate-900/5 text-slate-800"
          )}
        >
          <VolumeIcon className="size-4" />
          <span>{effectiveVolume === 0 ? "Muted" : "Sound"}</span>
        </button>
        <span
          className={cn(
            "text-xs font-semibold tabular-nums",
            isDark ? "text-white/60" : "text-slate-500"
          )}
        >
          {volumePercent}%
        </span>
      </div>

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
        }}
        onPointerUp={() => {
          if (useTimerStore.getState().volume > 0) {
            playClickSound()
          }
        }}
        className={cn(
          "h-1.5 w-full cursor-pointer appearance-none rounded-full outline-none",
          isDark ? "bg-white/15" : "bg-slate-200",
          accent.slider
        )}
      />
    </motion.div>
  )
})
VolumePopover.displayName = "VolumePopover"
