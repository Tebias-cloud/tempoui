"use client"

import { useEffect, useState } from "react"
import { motion } from "framer-motion"
import { X, Minus, Plus, RotateCcw, SlidersHorizontal } from "lucide-react"
import {
  DEFAULT_DURATIONS,
  DURATION_LIMITS,
  MODE_LABELS,
  useTimerStore,
  type ThemeType,
  type TimerMode,
} from "@/store/useTimerStore"
import { playClickSound } from "@/lib/audio"
import { cn } from "@/lib/utils"

interface SettingsModalProps {
  onClose: () => void
}

const MODES: TimerMode[] = ["focus", "shortBreak", "longBreak"]

function getAccentClasses(theme: ThemeType) {
  if (theme === "enderman") {
    return {
      toggleBg: "bg-fuchsia-500",
      buttonBg: "bg-fuchsia-500 hover:bg-fuchsia-400 text-white",
      ring: "focus:ring-fuchsia-400/50",
      icon: "text-fuchsia-400",
    }
  }
  if (theme === "galaxy") {
    return {
      toggleBg: "bg-orange-500",
      buttonBg: "bg-orange-500 hover:bg-orange-400 text-white",
      ring: "focus:ring-orange-400/50",
      icon: "text-orange-400",
    }
  }
  return {
    toggleBg: "bg-sky-500",
    buttonBg: "bg-sky-500 hover:bg-sky-400 text-white",
    ring: "focus:ring-sky-400/50",
    icon: "text-sky-400",
  }
}

export function SettingsModal({ onClose }: SettingsModalProps) {
  const {
    theme,
    isDark,
    durations,
    autoStartNext,
    updateDurations,
    setAutoStartNext,
    resetSettings,
  } = useTimerStore()

  const [drafts, setDrafts] = useState<Record<TimerMode, string>>({
    focus: String(durations.focus),
    shortBreak: String(durations.shortBreak),
    longBreak: String(durations.longBreak),
  })

  const accent = getAccentClasses(theme)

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
    playClickSound()
    const { min, max } = DURATION_LIMITS[mode]
    const current = durations[mode]
    const next = Math.min(max, Math.max(min, current + delta))
    updateDurations({ [mode]: next })
    setDrafts((prev) => ({ ...prev, [mode]: String(next) }))
  }

  const handleReset = () => {
    playClickSound()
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
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onClick={onClose}
      className={cn(
        "fixed inset-0 z-[60] flex items-center justify-center p-4 backdrop-blur-sm",
        isDark ? "bg-black/55" : "bg-slate-900/20"
      )}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.94, y: 12 }}
        transition={{ type: "spring", stiffness: 380, damping: 28 }}
        onClick={(e) => e.stopPropagation()}
        className={cn(
          "w-full max-w-md rounded-3xl border p-6 shadow-2xl backdrop-blur-2xl transition-colors duration-300",
          isDark
            ? "border-white/10 bg-zinc-950/85 text-white"
            : "border-white/80 bg-white/90 text-slate-900"
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2.5">
            <SlidersHorizontal className={cn("size-5", accent.icon)} />
            <h2 id="tempo-settings-title" className="text-base font-semibold tracking-tight">
              Timer Settings
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              playClickSound()
              onClose()
            }}
            aria-label="Close settings"
            className={cn(
              "rounded-full p-1.5 transition-colors",
              isDark
                ? "text-white/60 hover:bg-white/10 hover:text-white"
                : "text-slate-500 hover:bg-slate-900/10 hover:text-slate-900"
            )}
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Durations Section */}
        <div className="space-y-3">
          <p
            className={cn(
              "text-xs font-medium uppercase tracking-wider",
              isDark ? "text-white/45" : "text-slate-500"
            )}
          >
            Cycle Durations (minutes)
          </p>

          <div className="space-y-2.5">
            {MODES.map((mode) => {
              const { min, max } = DURATION_LIMITS[mode]
              const current = durations[mode]
              return (
                <div
                  key={mode}
                  className={cn(
                    "flex items-center justify-between rounded-2xl border px-4 py-3",
                    isDark
                      ? "border-white/[0.08] bg-white/[0.03]"
                      : "border-slate-200/80 bg-slate-50/80"
                  )}
                >
                  <div>
                    <label
                      htmlFor={`duration-${mode}`}
                      className="text-sm font-medium block"
                    >
                      {MODE_LABELS[mode]}
                    </label>
                    <span
                      className={cn(
                        "text-[11px]",
                        isDark ? "text-white/40" : "text-slate-500"
                      )}
                    >
                      {min}–{max} min
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleStep(mode, -1)}
                      disabled={current <= min}
                      aria-label={`Decrease ${MODE_LABELS[mode]} minutes`}
                      className={cn(
                        "flex size-8 items-center justify-center rounded-xl border transition-colors disabled:opacity-30",
                        isDark
                          ? "border-white/10 bg-white/5 text-white/80 hover:bg-white/10"
                          : "border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
                      )}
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
                      className={cn(
                        "w-14 rounded-xl border px-2 py-1.5 text-center text-sm font-semibold tabular-nums outline-none focus:ring-2",
                        accent.ring,
                        isDark
                          ? "border-white/10 bg-white/[0.06] text-white"
                          : "border-slate-200 bg-white text-slate-900"
                      )}
                    />

                    <button
                      type="button"
                      onClick={() => handleStep(mode, 1)}
                      disabled={current >= max}
                      aria-label={`Increase ${MODE_LABELS[mode]} minutes`}
                      className={cn(
                        "flex size-8 items-center justify-center rounded-xl border transition-colors disabled:opacity-30",
                        isDark
                          ? "border-white/10 bg-white/5 text-white/80 hover:bg-white/10"
                          : "border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
                      )}
                    >
                      <Plus className="size-3.5" />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Auto-start toggle */}
        <div
          className={cn(
            "mt-5 flex items-center justify-between gap-4 rounded-2xl border px-4 py-3.5",
            isDark
              ? "border-white/[0.08] bg-white/[0.03]"
              : "border-slate-200/80 bg-slate-50/80"
          )}
        >
          <div>
            <p className="text-sm font-medium">Auto-start next cycle</p>
            <p
              className={cn(
                "text-xs mt-0.5",
                isDark ? "text-white/45" : "text-slate-500"
              )}
            >
              Automatically begin the next break or focus session
            </p>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={autoStartNext}
            aria-label="Toggle auto-start next cycle"
            onClick={() => {
              playClickSound()
              setAutoStartNext(!autoStartNext)
            }}
            className={cn(
              "relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors duration-200",
              autoStartNext
                ? accent.toggleBg
                : isDark
                  ? "bg-white/15"
                  : "bg-slate-300"
            )}
          >
            <span
              className={cn(
                "inline-block size-4 transform rounded-full bg-white shadow-sm transition-transform duration-200",
                autoStartNext ? "translate-x-6" : "translate-x-1"
              )}
            />
          </button>
        </div>

        {/* Footer */}
        <div className="mt-6 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleReset}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium transition-colors",
              isDark
                ? "text-white/55 hover:bg-white/10 hover:text-white"
                : "text-slate-500 hover:bg-slate-200/70 hover:text-slate-900"
            )}
          >
            <RotateCcw className="size-3.5" />
            Reset defaults
          </button>

          <button
            type="button"
            onClick={() => {
              playClickSound()
              onClose()
            }}
            className={cn(
              "rounded-xl px-5 py-2 text-xs font-semibold shadow-sm transition-colors",
              accent.buttonBg
            )}
          >
            Done
          </button>
        </div>
      </motion.div>
    </motion.div>
  )
}
