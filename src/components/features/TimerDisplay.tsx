"use client"

import { useEffect, useRef } from "react"
import { motion } from "framer-motion"
import { Play, Pause, RotateCcw } from "lucide-react"
import {
  MODE_LABELS,
  useTimerStore,
  type TimerMode,
} from "@/store/useTimerStore"
import { AnimatedCircularProgressBar } from "@/components/ui/animated-circular-progress-bar"
import {
  playAlarmSound,
  playClickSound,
  registerAudioUnlockListeners,
} from "@/lib/audio"
import { sendCycleNotification } from "@/lib/notifications"
import { cn } from "@/lib/utils"

const DEFAULT_DOCUMENT_TITLE = "Tempo UI — Minimalist Pomodoro Timer"
const TIMER_MODES: TimerMode[] = ["focus", "shortBreak", "longBreak"]

export function TimerDisplay() {
  const {
    mode,
    durations,
    timeLeft,
    isRunning,
    theme,
    isDark,
    toggleTimer,
    setTimeLeft,
    setMode,
    resetTimer,
  } = useTimerStore()

  const activeDurationSeconds = Math.max(1, durations[mode] * 60)
  const endTimeRef = useRef<number | null>(null)
  const lastExpectedTimeLeftRef = useRef<number>(timeLeft)

  // Unlock AudioContext on first user interaction anywhere in the app (iOS/Safari)
  useEffect(() => {
    return registerAudioUnlockListeners()
  }, [])

  // Accurate wall-clock countdown with auto-start and notifications support
  useEffect(() => {
    if (!isRunning) {
      endTimeRef.current = null
      return
    }

    let cycleHandled = false
    const initialSeconds = useTimerStore.getState().timeLeft
    endTimeRef.current = Date.now() + initialSeconds * 1000
    lastExpectedTimeLeftRef.current = initialSeconds

    const tick = () => {
      if (cycleHandled || endTimeRef.current === null) return

      const currentState = useTimerStore.getState()
      // If duration was shortened in Settings while running, sync endTime
      if (currentState.timeLeft !== lastExpectedTimeLeftRef.current) {
        endTimeRef.current = Date.now() + currentState.timeLeft * 1000
        lastExpectedTimeLeftRef.current = currentState.timeLeft
      }

      const remainingSeconds = Math.max(
        0,
        Math.ceil((endTimeRef.current - Date.now()) / 1000)
      )

      if (remainingSeconds <= 0) {
        cycleHandled = true
        playAlarmSound()

        const { completedMode, nextMode, nextDurationMinutes } =
          currentState.completeCycle()

        if (currentState.notificationsEnabled) {
          sendCycleNotification(completedMode, nextMode, nextDurationMinutes)
        }
        return
      }

      if (remainingSeconds !== currentState.timeLeft) {
        lastExpectedTimeLeftRef.current = remainingSeconds
        setTimeLeft(remainingSeconds)
      }
    }

    const intervalId = window.setInterval(tick, 250)
    return () => {
      window.clearInterval(intervalId)
    }
  }, [isRunning, mode, setTimeLeft])

  const minutes = Math.floor(timeLeft / 60).toString().padStart(2, "0")
  const seconds = (timeLeft % 60).toString().padStart(2, "0")

  // Dynamic browser tab title while running; restore when paused/reset/unmounted
  useEffect(() => {
    if (isRunning) {
      document.title = `${minutes}:${seconds} · ${MODE_LABELS[mode]} — Tempo UI`
    } else {
      document.title = DEFAULT_DOCUMENT_TITLE
    }

    return () => {
      document.title = DEFAULT_DOCUMENT_TITLE
    }
  }, [isRunning, minutes, seconds, mode])

  const getThemeColors = () => {
    if (theme === "zen")
      return {
        primary: "#0ea5e9",
        secondary: isDark ? "rgba(14,165,233,0.25)" : "rgba(14,165,233,0.15)",
      }
    if (theme === "enderman")
      return {
        primary: "#d946ef",
        secondary: isDark ? "rgba(217,70,239,0.25)" : "rgba(217,70,239,0.15)",
      }
    if (theme === "galaxy")
      return {
        primary: "#f97316",
        secondary: isDark ? "rgba(249,115,22,0.25)" : "rgba(249,115,22,0.15)",
      }
    return { primary: "#ffffff", secondary: "rgba(255,255,255,0.20)" }
  }
  const { primary, secondary } = getThemeColors()

  return (
    <div className="relative flex flex-col items-center justify-center">
      {/* Selector de Modo: Idéntico al Dock, súper transparente */}
      <div
        className={cn(
          "absolute -top-20 md:-top-24 flex p-1 z-30 rounded-full transition-all duration-1000",
          "w-[290px] md:w-[320px]",
          isDark
            ? "bg-white/[0.03] backdrop-blur-md border border-white/[0.08] shadow-none"
            : "bg-white/40 backdrop-blur-md border border-white/60 shadow-sm"
        )}
      >
        {TIMER_MODES.map((m) => {
          const isActive = mode === m
          return (
            <button
              key={m}
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                playClickSound()
                setMode(m)
              }}
              className={cn(
                "relative flex-1 flex items-center justify-center py-1.5 text-xs font-medium transition-colors duration-500 rounded-full",
                isActive
                  ? isDark
                    ? "text-white font-bold drop-shadow-[0_0_8px_rgba(255,255,255,0.5)]"
                    : "text-slate-900 font-bold"
                  : isDark
                    ? "text-slate-300 hover:text-white"
                    : "text-slate-600 hover:text-slate-900"
              )}
            >
              {isActive && (
                <motion.div
                  layoutId="active-tab-pill"
                  className={cn(
                    "absolute inset-0 rounded-full shadow-sm",
                    isDark ? "bg-white/10 border border-white/10" : "bg-white/60"
                  )}
                  transition={{ type: "spring", stiffness: 300, damping: 25 }}
                />
              )}
              <span className="relative z-10">{MODE_LABELS[m]}</span>
            </button>
          )
        })}
      </div>

      {/* Temporizador Central */}
      <motion.div
        className="relative flex cursor-pointer items-center justify-center group"
        onClick={() => {
          playClickSound()
          toggleTimer()
        }}
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.98 }}
        transition={{ type: "spring", stiffness: 200, damping: 25, mass: 0.5 }}
      >
        <div className="w-80 h-80 md:w-[450px] md:h-[450px] flex items-center justify-center relative transition-transform duration-700">
          <AnimatedCircularProgressBar
            max={activeDurationSeconds}
            min={0}
            value={Math.min(timeLeft, activeDurationSeconds)}
            gaugePrimaryColor={primary}
            gaugeSecondaryColor={secondary}
            className="w-full h-full opacity-90 transition-opacity duration-500"
          />
        </div>

        {/* NÚMEROS Y CONTROLES */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <div
            className={cn(
              "flex items-center justify-center select-none transition-colors duration-1000",
              "tabular-nums font-semibold tracking-tighter text-[7.5rem] md:text-[8.5rem]",
              isDark
                ? "text-white/95 drop-shadow-[0_0_25px_rgba(255,255,255,0.15)]"
                : "text-slate-800/90 drop-shadow-[0_4px_20px_rgba(0,0,0,0.08)]"
            )}
          >
            <span>{minutes}</span>
            <span className="mx-1 md:mx-2 relative -top-2">:</span>
            <span>{seconds}</span>
          </div>

          <div className="absolute bottom-12 md:bottom-20 flex items-center justify-center gap-14 transition-all duration-500 ease-out pointer-events-auto">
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
                "p-2 transition-all duration-300 hover:-rotate-180 hover:scale-110 active:scale-90",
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
                "p-2 transition-all duration-300 hover:scale-110 active:scale-90",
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
        </div>
      </motion.div>
    </div>
  )
}
