"use client"

import React from "react"
import { Play, Pause, RotateCcw } from "lucide-react"
import { useTimerStore } from "@/store/useTimerStore"
import { useTimerEngine } from "@/hooks/useTimerEngine"
import { useKeyboardShortcuts } from "@/hooks/useKeyboardShortcuts"
import { usePerformanceMode } from "@/hooks/usePerformanceMode"
import { useImmersiveIdle } from "@/hooks/useImmersiveIdle"
import { AnimatedCircularProgressBar } from "@/components/ui/animated-circular-progress-bar"
import {
  playPauseSound,
  playStartSound,
  playStepSound,
  syncAmbientAudio,
  unlockAudioContext,
} from "@/lib/audio"
import { cn } from "@/lib/utils"

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] as const
const CYCLE_SLOTS = [0, 1, 2, 3] as const

interface OdometerDigitProps {
  digit: number
  animate: boolean
}

/**
 * Rolling vertical drum (0-9) with soft top/bottom alpha mask.
 * Wrapped in React.memo so ONLY the individual digit slot whose value changes animates.
 */
const OdometerDigit = React.memo(function OdometerDigit({
  digit,
  animate,
}: OdometerDigitProps) {
  const safeDigit = Number.isFinite(digit) ? Math.min(9, Math.max(0, digit)) : 0

  return (
    <span
      className={cn(
        "relative inline-block h-[1.08em] w-[0.6em] overflow-hidden align-middle",
        animate && "odometer-mask"
      )}
    >
      <span
        className={cn(
          "flex flex-col will-change-transform",
          animate
            ? "transition-transform duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
            : "transition-none"
        )}
        style={{
          transform: `translate3d(0, -${safeDigit * 10}%, 0)`,
        }}
      >
        {DIGITS.map((n) => (
          <span
            key={n}
            aria-hidden={n !== safeDigit}
            className="flex h-[1.08em] items-center justify-center leading-none"
          >
            {n}
          </span>
        ))}
      </span>
    </span>
  )
})
OdometerDigit.displayName = "OdometerDigit"

/**
 * Minimalist 4-round Pomodoro cycle indicator (● ● ○ ○) with English micro-label
 * and hover/focus tooltip. Isolated from per-second `timeLeft` ticks.
 */
const CycleIndicator = React.memo(function CycleIndicator() {
  const completedFocusSessions = useTimerStore(
    (state) => state.completedFocusSessions
  )
  const mode = useTimerStore((state) => state.mode)
  const isImmersiveIdle = useImmersiveIdle()

  const mod = completedFocusSessions % 4
  const filledCount =
    mode === "longBreak" && completedFocusSessions > 0 && mod === 0 ? 4 : mod
  const currentSessionNumber = Math.min(4, filledCount + 1)
  const remainingUntilLong = Math.max(0, 4 - filledCount)

  const microLabel =
    mode === "focus"
      ? `Focus ${currentSessionNumber} of 4`
      : mode === "shortBreak"
        ? "Short Break"
        : "Long Break"

  const tooltipText =
    mode === "focus"
      ? remainingUntilLong === 1
        ? `Focus ${currentSessionNumber} of 4 · Final session before long break`
        : `Focus ${currentSessionNumber} of 4 · ${remainingUntilLong - 1} more after this until long break`
      : mode === "shortBreak"
        ? `Short Break · ${filledCount} of 4 focus sessions completed`
        : "Long Break · 4 of 4 completed, cycle resets next"

  return (
    <div
      role="status"
      aria-label={`${microLabel}. ${tooltipText}`}
      onClick={(e) => e.stopPropagation()}
      tabIndex={0}
      className="group/cycle pointer-events-auto relative z-30 flex flex-col items-center gap-[1.6cqw] rounded-xl px-2 py-0.5 outline-none focus-visible:ring-2 focus-visible:ring-accent-ring"
    >
      <span
        className={cn(
          "text-[clamp(9px,3.1cqw,11px)] font-medium tracking-wider uppercase text-text-muted transition-opacity duration-700 ease-out select-none whitespace-nowrap",
          isImmersiveIdle ? "opacity-25 group-hover/cycle:opacity-100" : "opacity-85"
        )}
      >
        {microLabel}
      </span>

      <div className="flex items-center gap-[2.2cqw]" aria-hidden="true">
        {CYCLE_SLOTS.map((slot) => {
          const isCompleted = slot < filledCount
          const isCurrentFocus = mode === "focus" && slot === filledCount

          return (
            <span
              key={slot}
              className={cn(
                "size-[clamp(6px,2cqw,8px)] rounded-full transition-[transform,background-color,border-color] duration-300 ease-out",
                isCompleted
                  ? "bg-accent scale-100"
                  : isCurrentFocus
                    ? "border border-accent bg-accent/25 scale-105"
                    : "border border-border-strong bg-transparent scale-95 opacity-70"
              )}
            />
          )
        })}
      </div>

      {/* Subtle hover/focus tooltip */}
      <div
        role="tooltip"
        className="pointer-events-none absolute top-full mt-1.5 z-30 max-w-[calc(100vw-3rem)] whitespace-normal text-center sm:whitespace-nowrap rounded-lg border border-border-default bg-surface-elevated-solid px-2.5 py-1 text-[11px] font-medium text-text-secondary shadow-popover opacity-0 translate-y-1 transition-[opacity,transform] duration-200 ease-out group-hover/cycle:opacity-100 group-hover/cycle:translate-y-0 group-focus-within/cycle:opacity-100 group-focus-within/cycle:translate-y-0"
      >
        {tooltipText}
      </div>
    </div>
  )
})
CycleIndicator.displayName = "CycleIndicator"

/**
 * Isolated component subscribed ONLY to `timeLeft` for the Rolling Odometer digits.
 * Progress ring lives in its own isolated rAF component with zero React re-renders per tick.
 */
const TimerDigits = React.memo(function TimerDigits() {
  const timeLeft = useTimerStore((state) => state.timeLeft)
  const mode = useTimerStore((state) => state.mode)
  const { isPerformanceMode } = usePerformanceMode()

  const totalMinutes = Math.floor(timeLeft / 60)
  const totalSeconds = timeLeft % 60
  const m1 = Math.floor(totalMinutes / 10) % 10
  const m2 = totalMinutes % 10
  const s1 = Math.floor(totalSeconds / 10)
  const s2 = totalSeconds % 10
  const mHundred = Math.floor(totalMinutes / 100)
  const animateDigits = !isPerformanceMode

  return (
    <div className="flex items-center justify-center pointer-events-none">
      <div
        aria-live="off"
        aria-label={`${totalMinutes.toString().padStart(2, "0")}:${totalSeconds.toString().padStart(2, "0")}`}
        data-mode={mode}
        className={cn(
          "flex items-center justify-center select-none transition-colors duration-300 tabular-nums font-semibold tracking-tighter text-text-primary leading-none",
          mHundred > 0
            ? "text-[clamp(2.5rem,20cqw,6.25rem)]"
            : "text-[clamp(3.25rem,24.5cqw,7.5rem)]"
        )}
        style={
          isPerformanceMode
            ? undefined
            : { textShadow: "var(--timer-text-shadow)" }
        }
      >
        <span className="inline-flex items-center">
          {mHundred > 0 && (
            <OdometerDigit digit={mHundred} animate={animateDigits} />
          )}
          <OdometerDigit digit={m1} animate={animateDigits} />
          <OdometerDigit digit={m2} animate={animateDigits} />
        </span>
        <span className="mx-[0.03em] relative -top-[0.06em] inline-block leading-none">
          :
        </span>
        <span className="inline-flex items-center">
          <OdometerDigit digit={s1} animate={animateDigits} />
          <OdometerDigit digit={s2} animate={animateDigits} />
        </span>
      </div>
    </div>
  )
})
TimerDigits.displayName = "TimerDigits"

/**
 * Isolated action buttons subscribed ONLY to `isRunning`
 * — never re-renders during countdown ticks or theme changes.
 */
const TimerControls = React.memo(function TimerControls() {
  const isRunning = useTimerStore((state) => state.isRunning)
  const toggleTimer = useTimerStore((state) => state.toggleTimer)
  const resetTimer = useTimerStore((state) => state.resetTimer)
  const { isPerformanceMode } = usePerformanceMode()

  return (
    <div className="flex items-center justify-center gap-[8cqw] pointer-events-auto">
      <button
        type="button"
        aria-label="Reset timer"
        title="Reset timer (R)"
        onClick={(e) => {
          e.stopPropagation()
          unlockAudioContext()
          playStepSound()
          resetTimer()
        }}
        className="group/reset inline-flex min-w-[44px] min-h-[44px] items-center justify-center rounded-full p-2 text-text-secondary transition-[transform,color,background-color] duration-200 ease-out hover:bg-surface-hover hover:text-text-primary hover:scale-110 active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-ring"
      >
        <RotateCcw
          className={cn(
            "size-[clamp(22px,7.4cqw,32px)]",
            !isPerformanceMode &&
              "transition-transform duration-300 ease-out group-hover/reset:-rotate-180"
          )}
          strokeWidth={1.6}
        />
      </button>

      <button
        type="button"
        aria-label={isRunning ? "Pause timer" : "Start timer"}
        title={isRunning ? "Pause (Space)" : "Start (Space)"}
        onClick={(e) => {
          e.stopPropagation()
          unlockAudioContext()
          const willStart = !useTimerStore.getState().isRunning
          toggleTimer()
          if (willStart) {
            playStartSound()
          } else {
            playPauseSound()
          }
          syncAmbientAudio(true)
        }}
        className="inline-flex min-w-[44px] min-h-[44px] items-center justify-center rounded-full p-2 text-text-secondary transition-[transform,color,background-color] duration-200 ease-out hover:bg-surface-hover hover:text-text-primary hover:scale-110 active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-ring"
      >
        <span
          key={isPerformanceMode ? "icon" : isRunning ? "pause" : "play"}
          className={cn(
            "inline-flex items-center justify-center",
            !isPerformanceMode && "animate-icon-pop"
          )}
        >
          {isRunning ? (
            <Pause className="size-[clamp(24px,8.2cqw,36px)]" strokeWidth={1.6} />
          ) : (
            <Play className="size-[clamp(24px,8.2cqw,36px)] ml-0.5" strokeWidth={1.6} />
          )}
        </span>
      </button>
    </div>
  )
})
TimerControls.displayName = "TimerControls"

export const TimerDisplay = React.memo(function TimerDisplay() {
  useTimerEngine()
  useKeyboardShortcuts()

  const toggleTimer = useTimerStore((state) => state.toggleTimer)
  const { isPerformanceMode } = usePerformanceMode()

  return (
    <div className="relative flex flex-col items-center justify-center">
      {/* Central Timer Surface (pure CSS transform on hover/active, zero layout thrash) */}
      <div
        role="group"
        aria-label="Pomodoro timer"
        className={cn(
          "tempo-ring-shell relative flex cursor-pointer items-center justify-center group will-change-transform",
          !isPerformanceMode &&
            "transition-transform duration-200 ease-out hover:scale-[1.012] active:scale-[0.985]"
        )}
        onClick={() => {
          unlockAudioContext()
          const willStart = !useTimerStore.getState().isRunning
          toggleTimer()
          if (willStart) {
            playStartSound()
          } else {
            playPauseSound()
          }
          syncAmbientAudio(true)
        }}
      >
        <AnimatedCircularProgressBar
          gaugePrimaryColor="var(--accent)"
          gaugeSecondaryColor="var(--accent-track)"
          disableTransition={isPerformanceMode}
          className="w-full h-full opacity-95"
        />

        {/* Proportional inner layout keeps comfortable breathing room inside the 10% SVG stroke */}
        <div className="pointer-events-none absolute inset-[14.5%] z-20 flex flex-col items-center justify-between py-[1.5cqw]">
          <CycleIndicator />
          <TimerDigits />
          <TimerControls />
        </div>
      </div>
    </div>
  )
})
TimerDisplay.displayName = "TimerDisplay"
