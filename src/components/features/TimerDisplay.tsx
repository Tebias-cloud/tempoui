"use client"

import React from "react"
import { Play, Pause, RotateCcw } from "lucide-react"
import { useTimerStore } from "@/store/useTimerStore"
import { useTimerEngine } from "@/hooks/useTimerEngine"
import { usePerformanceMode } from "@/hooks/usePerformanceMode"
import { ModeSelector } from "@/components/features/ModeSelector"
import { AnimatedCircularProgressBar } from "@/components/ui/animated-circular-progress-bar"
import { getTimerRingColors } from "@/lib/theme"
import { playClickSound } from "@/lib/audio"
import { cn } from "@/lib/utils"

/**
 * Isolated component subscribed ONLY to the changing countdown state (`timeLeft`)
 * so per-second ticks never re-render sibling controls, dock, or background layers.
 */
const TimerDial = React.memo(function TimerDial() {
  const timeLeft = useTimerStore((state) => state.timeLeft)
  const mode = useTimerStore((state) => state.mode)
  const activeDurationMinutes = useTimerStore((state) => state.durations[state.mode])
  const theme = useTimerStore((state) => state.theme)
  const isDark = useTimerStore((state) => state.isDark)
  const { isPerformanceMode } = usePerformanceMode()

  const activeDurationSeconds = Math.max(1, activeDurationMinutes * 60)
  const minutes = Math.floor(timeLeft / 60).toString().padStart(2, "0")
  const seconds = (timeLeft % 60).toString().padStart(2, "0")
  const { primary, secondary } = getTimerRingColors(theme, isDark)

  return (
    <>
      <div className="w-80 h-80 md:w-[450px] md:h-[450px] flex items-center justify-center relative">
        <AnimatedCircularProgressBar
          max={activeDurationSeconds}
          min={0}
          value={Math.min(timeLeft, activeDurationSeconds)}
          gaugePrimaryColor={primary}
          gaugeSecondaryColor={secondary}
          disableTransition={isPerformanceMode}
          className="w-full h-full opacity-90"
        />
      </div>

      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
        <div
          aria-live="off"
          data-mode={mode}
          className={cn(
            "flex items-center justify-center select-none transition-colors duration-300",
            "tabular-nums font-semibold tracking-tighter text-[7.5rem] md:text-[8.5rem]",
            isDark ? "text-white/95" : "text-slate-800/90"
          )}
          style={
            isPerformanceMode
              ? undefined
              : {
                  textShadow: isDark
                    ? "0 0 24px rgba(255,255,255,0.12)"
                    : "0 4px 18px rgba(0,0,0,0.08)",
                }
          }
        >
          <span>{minutes}</span>
          <span className="mx-1 md:mx-2 relative -top-2">:</span>
          <span>{seconds}</span>
        </div>
      </div>
    </>
  )
})
TimerDial.displayName = "TimerDial"

/**
 * Isolated action buttons subscribed ONLY to `isRunning` and `isDark`
 * — never re-renders during countdown ticks.
 */
const TimerControls = React.memo(function TimerControls() {
  const isRunning = useTimerStore((state) => state.isRunning)
  const isDark = useTimerStore((state) => state.isDark)
  const toggleTimer = useTimerStore((state) => state.toggleTimer)
  const resetTimer = useTimerStore((state) => state.resetTimer)

  return (
    <div className="absolute bottom-12 md:bottom-20 flex items-center justify-center gap-14 pointer-events-auto">
      <button
        type="button"
        aria-label="Reset timer"
        title="Reset timer"
        onClick={(e) => {
          e.stopPropagation()
          playClickSound()
          resetTimer()
        }}
        className={cn(
          "p-2 transition-transform transition-colors duration-200 hover:-rotate-180 hover:scale-110 active:scale-90",
          isDark
            ? "text-white/70 hover:text-white"
            : "text-slate-500 hover:text-slate-800"
        )}
      >
        <RotateCcw className="size-7 md:size-8" strokeWidth={1.5} />
      </button>

      <button
        type="button"
        aria-label={isRunning ? "Pause timer" : "Start timer"}
        title={isRunning ? "Pause" : "Start"}
        onClick={(e) => {
          e.stopPropagation()
          playClickSound()
          toggleTimer()
        }}
        className={cn(
          "p-2 transition-transform transition-colors duration-200 hover:scale-110 active:scale-90",
          isDark
            ? "text-white/70 hover:text-white"
            : "text-slate-500 hover:text-slate-800"
        )}
      >
        {isRunning ? (
          <Pause className="size-8 md:size-9" strokeWidth={1.5} />
        ) : (
          <Play className="size-8 md:size-9 ml-1" strokeWidth={1.5} />
        )}
      </button>
    </div>
  )
})
TimerControls.displayName = "TimerControls"

export const TimerDisplay = React.memo(function TimerDisplay() {
  useTimerEngine()

  const toggleTimer = useTimerStore((state) => state.toggleTimer)
  const { isPerformanceMode } = usePerformanceMode()

  return (
    <div className="relative flex flex-col items-center justify-center">
      <ModeSelector />

      {/* Central Timer Surface (pure CSS transform on hover/active, zero layout thrash) */}
      <div
        role="group"
        aria-label="Pomodoro timer"
        className={cn(
          "relative flex cursor-pointer items-center justify-center group will-change-transform",
          !isPerformanceMode &&
            "transition-transform duration-200 hover:scale-[1.01] active:scale-[0.985]"
        )}
        onClick={() => {
          playClickSound()
          toggleTimer()
        }}
      >
        <TimerDial />
        <TimerControls />
      </div>
    </div>
  )
})
TimerDisplay.displayName = "TimerDisplay"
