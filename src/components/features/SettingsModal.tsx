"use client"

import React, { useEffect, useState } from "react"
import { motion } from "framer-motion"
import { X, Minus, Plus, RotateCcw, SlidersHorizontal, Zap } from "lucide-react"
import {
  DEFAULT_DURATIONS,
  DURATION_LIMITS,
  MODE_LABELS,
  useTimerStore,
  type TimerMode,
} from "@/store/useTimerStore"
import { usePerformanceMode } from "@/hooks/usePerformanceMode"
import { playStepSound, playToggleSound } from "@/lib/audio"
import { cn } from "@/lib/utils"

interface SettingsModalProps {
  onClose: () => void
}

const MODES: TimerMode[] = ["focus", "shortBreak", "longBreak"]

export const SettingsModal = React.memo(function SettingsModal({
  onClose,
}: SettingsModalProps) {
  const durations = useTimerStore((state) => state.durations)
  const autoStartNext = useTimerStore((state) => state.autoStartNext)
  const updateDurations = useTimerStore((state) => state.updateDurations)
  const setAutoStartNext = useTimerStore((state) => state.setAutoStartNext)
  const resetSettings = useTimerStore((state) => state.resetSettings)

  const { isPerformanceMode, systemReducedMotion, setPerformanceMode } =
    usePerformanceMode()

  const [drafts, setDrafts] = useState<Record<TimerMode, string>>({
    focus: String(durations.focus),
    shortBreak: String(durations.shortBreak),
    longBreak: String(durations.longBreak),
  })

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose()
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [onClose])

  const commitModeValue = (mode: TimerMode, rawValue: string) => {
    const { min, max } = DURATION_LIMITS[mode]
    const parsed = parseInt(rawValue, 10)
    if (Number.isNaN(parsed)) {
      setDrafts((prev) => ({ ...prev, [mode]: String(durations[mode]) }))
      return
    }
    const clamped = Math.min(max, Math.max(min, parsed))
    updateDurations({ [mode]: clamped })
    setDrafts((prev) => ({ ...prev, [mode]: String(clamped) }))
  }

  const handleInputChange = (mode: TimerMode, value: string) => {
    if (!/^\d*$/.test(value)) return
    setDrafts((prev) => ({ ...prev, [mode]: value }))

    const parsed = parseInt(value, 10)
    const { min, max } = DURATION_LIMITS[mode]
    if (!Number.isNaN(parsed) && parsed >= min && parsed <= max) {
      updateDurations({ [mode]: parsed })
    }
  }

  const handleStep = (mode: TimerMode, delta: number) => {
    playStepSound()
    const { min, max } = DURATION_LIMITS[mode]
    const current = durations[mode]
    const next = Math.min(max, Math.max(min, current + delta))
    updateDurations({ [mode]: next })
    setDrafts((prev) => ({ ...prev, [mode]: String(next) }))
  }

  const handleReset = () => {
    playStepSound()
    resetSettings()
    setDrafts({
      focus: String(DEFAULT_DURATIONS.focus),
      shortBreak: String(DEFAULT_DURATIONS.shortBreak),
      longBreak: String(DEFAULT_DURATIONS.longBreak),
    })
  }

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-labelledby="tempo-settings-title"
      initial={isPerformanceMode ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={isPerformanceMode ? undefined : { opacity: 0 }}
      transition={{ duration: 0.14, ease: "easeOut" }}
      onClick={onClose}
      className={cn(
        "fixed inset-0 z-[60] flex items-center justify-center px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))] bg-overlay",
        !isPerformanceMode && "backdrop-blur-sm"
      )}
    >
      <motion.div
        initial={isPerformanceMode ? false : { opacity: 0, scale: 0.96, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.16, ease: "easeOut" }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md max-h-[calc(100dvh-2rem-env(safe-area-inset-top)-env(safe-area-inset-bottom))] overflow-y-auto rounded-3xl border border-border-default bg-surface-elevated-solid p-5 sm:p-6 text-text-primary shadow-modal transition-colors duration-200 will-change-transform"
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-3.5 sm:pb-4 mb-4 sm:mb-5 border-b border-border-subtle">
          <div className="flex items-center gap-2.5">
            <SlidersHorizontal className="size-5 text-accent" />
            <h2
              id="tempo-settings-title"
              className="text-base font-semibold tracking-tight text-text-primary"
            >
              Timer Settings
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              playStepSound()
              onClose()
            }}
            aria-label="Close settings"
            className="inline-flex min-w-[44px] min-h-[44px] sm:min-w-0 sm:min-h-0 sm:p-1.5 items-center justify-center rounded-full text-text-secondary transition-colors hover:bg-surface-hover hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-ring"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Durations Section */}
        <div className="space-y-3">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-text-muted">
            Cycle Durations (minutes)
          </p>

          <div className="space-y-2.5">
            {MODES.map((mode) => {
              const { min, max } = DURATION_LIMITS[mode]
              const current = durations[mode]
              return (
                <div
                  key={mode}
                  className="flex items-center justify-between gap-2 rounded-2xl border border-border-subtle bg-surface-card px-3.5 sm:px-4 py-2.5 sm:py-3 shadow-card"
                >
                  <div className="min-w-0">
                    <label
                      htmlFor={`duration-${mode}`}
                      className="text-sm font-medium text-text-primary block"
                    >
                      {MODE_LABELS[mode]}
                    </label>
                    <span className="text-[11px] text-text-muted">
                      {min}–{max} min
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleStep(mode, -1)}
                      disabled={current <= min}
                      aria-label={`Decrease ${MODE_LABELS[mode]} minutes`}
                      className="flex size-11 sm:size-8 items-center justify-center rounded-xl border border-border-default bg-surface-control text-text-primary shadow-control transition-[transform,color,background-color,border-color] duration-150 ease-out hover:border-border-strong hover:bg-surface-hover hover:scale-105 active:scale-92 disabled:opacity-35 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-ring"
                    >
                      <Minus className="size-3.5" />
                    </button>

                    <input
                      id={`duration-${mode}`}
                      type="text"
                      inputMode="numeric"
                      value={drafts[mode]}
                      onChange={(e) => handleInputChange(mode, e.target.value)}
                      onBlur={(e) => commitModeValue(mode, e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          commitModeValue(mode, e.currentTarget.value)
                          e.currentTarget.blur()
                        }
                      }}
                      className="w-12 sm:w-14 min-h-[44px] sm:min-h-0 rounded-xl border border-border-default bg-surface-input px-2 py-1.5 text-center text-sm font-semibold tabular-nums text-text-primary shadow-input outline-none transition-colors hover:border-border-strong focus:border-accent focus:ring-2 focus:ring-accent-ring"
                    />

                    <button
                      type="button"
                      onClick={() => handleStep(mode, 1)}
                      disabled={current >= max}
                      aria-label={`Increase ${MODE_LABELS[mode]} minutes`}
                      className="flex size-11 sm:size-8 items-center justify-center rounded-xl border border-border-default bg-surface-control text-text-primary shadow-control transition-[transform,color,background-color,border-color] duration-150 ease-out hover:border-border-strong hover:bg-surface-hover hover:scale-105 active:scale-92 disabled:opacity-35 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-ring"
                    >
                      <Plus className="size-3.5" />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Toggles Section */}
        <div className="mt-5 space-y-2.5">
          {/* Auto-start toggle */}
          <div className="flex items-center justify-between gap-4 rounded-2xl border border-border-subtle bg-surface-card px-4 py-3.5 shadow-card">
            <div>
              <p className="text-sm font-medium text-text-primary">
                Auto-start next cycle
              </p>
              <p className="text-xs mt-0.5 text-text-secondary">
                Automatically begin the next break or focus session
              </p>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={autoStartNext}
              aria-label="Toggle auto-start next cycle"
              onClick={() => {
                const next = !autoStartNext
                playToggleSound(next)
                setAutoStartNext(next)
              }}
              className="inline-flex min-h-[44px] min-w-[44px] sm:min-h-0 sm:min-w-0 shrink-0 cursor-pointer items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-ring"
            >
              <span
                className={cn(
                  "relative inline-flex h-6 w-11 items-center rounded-full border transition-colors duration-200",
                  autoStartNext
                    ? "border-transparent bg-accent-solid"
                    : "border-border-subtle bg-control-track"
                )}
              >
                <span
                  className={cn(
                    "inline-block size-4 transform rounded-full bg-accent-foreground shadow-control transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]",
                    autoStartNext ? "translate-x-6" : "translate-x-1"
                  )}
                />
              </span>
            </button>
          </div>

          {/* Performance Mode / Reduce Motion toggle */}
          <div className="flex items-center justify-between gap-4 rounded-2xl border border-border-subtle bg-surface-card px-4 py-3.5 shadow-card">
            <div>
              <div className="flex items-center gap-1.5">
                <Zap className="size-3.5 text-accent" />
                <p className="text-sm font-medium text-text-primary">
                  Performance Mode / Reduce motion
                </p>
              </div>
              <p className="text-xs mt-0.5 text-text-secondary">
                {systemReducedMotion
                  ? "Disables particles, blur and motion (system preference active)"
                  : "Instantly disables particles, heavy blur and animations"}
              </p>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={isPerformanceMode}
              aria-label="Toggle performance mode and reduce motion"
              onClick={() => {
                const next = !isPerformanceMode
                playToggleSound(next)
                setPerformanceMode(next)
              }}
              className="inline-flex min-h-[44px] min-w-[44px] sm:min-h-0 sm:min-w-0 shrink-0 cursor-pointer items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-ring"
            >
              <span
                className={cn(
                  "relative inline-flex h-6 w-11 items-center rounded-full border transition-colors duration-200",
                  isPerformanceMode
                    ? "border-transparent bg-accent-solid"
                    : "border-border-subtle bg-control-track"
                )}
              >
                <span
                  className={cn(
                    "inline-block size-4 transform rounded-full bg-accent-foreground shadow-control transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]",
                    isPerformanceMode ? "translate-x-6" : "translate-x-1"
                  )}
                />
              </span>
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-5 sm:mt-6 pt-4 border-t border-border-subtle flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex min-h-[44px] sm:min-h-0 items-center gap-1.5 rounded-xl border border-transparent px-3 py-2 text-xs font-medium text-text-secondary transition-[transform,color,background-color,border-color] duration-150 ease-out hover:border-border-subtle hover:bg-surface-hover hover:text-text-primary active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-ring"
          >
            <RotateCcw className="size-3.5" />
            Reset defaults
          </button>

          <button
            type="button"
            onClick={() => {
              playStepSound()
              onClose()
            }}
            className="inline-flex min-h-[44px] sm:min-h-0 items-center justify-center rounded-xl bg-accent-solid px-5 py-2 text-xs font-semibold text-accent-foreground shadow-accent transition-[transform,background-color,box-shadow] duration-150 ease-out hover:bg-accent-solid-hover hover:scale-[1.02] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-ring"
          >
            Done
          </button>
        </div>

        {/* Subtle Maker Credit */}
        <div className="mt-3 pt-2.5 border-t border-border-subtle/70 text-center">
          <a
            href="https://tebdev.tech"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] sm:min-h-0 items-center gap-1 rounded px-2 text-xs text-text-muted transition-colors duration-200 hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-ring"
          >
            Crafted by TebDev ↗
          </a>
        </div>
      </motion.div>
    </motion.div>
  )
})
SettingsModal.displayName = "SettingsModal"
