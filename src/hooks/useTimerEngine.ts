"use client"

import { useEffect, useRef } from "react"
import { MODE_LABELS, useTimerStore } from "@/store/useTimerStore"
import {
  playAlarmSound,
  preloadAlarmSound,
  registerAudioUnlockListeners,
  stopAllAmbientAudio,
  syncAmbientAudio,
} from "@/lib/audio"
import { sendCycleNotification } from "@/lib/notifications"
import {
  ensureTimerClockStarted,
  pauseTimerClock,
  resetTimerClock,
  syncTimerClock,
} from "@/lib/timerClock"

const DEFAULT_DOCUMENT_TITLE = "Tempo UI — Minimalist Pomodoro Timer"

/**
 * Encapsulates wall-clock countdown ticking, cycle transitions, high-res clock
 * anchor for smooth SVG progress, instant background-tab resync, audio unlock/ambient sync,
 * and dynamic document.title.
 */
export function useTimerEngine(): void {
  const isRunning = useTimerStore((state) => state.isRunning)
  const mode = useTimerStore((state) => state.mode)
  const setTimeLeft = useTimerStore((state) => state.setTimeLeft)

  const endTimeRef = useRef<number | null>(null)
  const lastExpectedTimeLeftRef = useRef<number>(0)

  // Unlock AudioContext & warm up /sounds/bowl.mp3 on first interaction
  useEffect(() => {
    const cleanup = registerAudioUnlockListeners()
    const handleWarmup = () => {
      preloadAlarmSound()
    }
    window.addEventListener("pointerdown", handleWarmup, { once: true, passive: true })
    window.addEventListener("touchstart", handleWarmup, { once: true, passive: true })
    window.addEventListener("keydown", handleWarmup, { once: true, passive: true })
    return () => {
      cleanup()
      window.removeEventListener("pointerdown", handleWarmup)
      window.removeEventListener("touchstart", handleWarmup)
      window.removeEventListener("keydown", handleWarmup)
    }
  }, [])

  // Accurate wall-clock countdown with immediate visibilitychange resync
  useEffect(() => {
    if (!isRunning) {
      pauseTimerClock()
      endTimeRef.current = null
      return
    }

    let cycleHandled = false
    const initialSeconds = useTimerStore.getState().timeLeft
    endTimeRef.current = ensureTimerClockStarted(initialSeconds)
    lastExpectedTimeLeftRef.current = initialSeconds

    const tick = () => {
      if (cycleHandled || endTimeRef.current === null) return

      const currentState = useTimerStore.getState()
      if (currentState.timeLeft !== lastExpectedTimeLeftRef.current) {
        endTimeRef.current = syncTimerClock(currentState.timeLeft)
        lastExpectedTimeLeftRef.current = currentState.timeLeft
      }

      const remainingSeconds = Math.max(
        0,
        Math.ceil((endTimeRef.current - Date.now()) / 1000)
      )

      if (remainingSeconds <= 0) {
        cycleHandled = true
        resetTimerClock()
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

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        tick()
      }
    }

    const intervalId = window.setInterval(tick, 200)
    document.addEventListener("visibilitychange", handleVisibilityChange)
    return () => {
      window.clearInterval(intervalId)
      document.removeEventListener("visibilitychange", handleVisibilityChange)
    }
  }, [isRunning, mode, setTimeLeft])

  // Imperative store subscription for document.title & independent ambient soundscape sync
  useEffect(() => {
    const syncTitle = (
      running: boolean,
      secondsLeft: number,
      activeMode: keyof typeof MODE_LABELS
    ) => {
      if (!running) {
        if (document.title !== DEFAULT_DOCUMENT_TITLE) {
          document.title = DEFAULT_DOCUMENT_TITLE
        }
        return
      }
      const mins = Math.floor(secondsLeft / 60).toString().padStart(2, "0")
      const secs = (secondsLeft % 60).toString().padStart(2, "0")
      const nextTitle = `${mins}:${secs} · ${MODE_LABELS[activeMode]} — Tempo UI`
      if (document.title !== nextTitle) {
        document.title = nextTitle
      }
    }

    const initial = useTimerStore.getState()
    syncTitle(initial.isRunning, initial.timeLeft, initial.mode)

    const unsubscribe = useTimerStore.subscribe((state, prev) => {
      if (
        state.isRunning !== prev.isRunning ||
        state.timeLeft !== prev.timeLeft ||
        state.mode !== prev.mode
      ) {
        syncTitle(state.isRunning, state.timeLeft, state.mode)
      }

      if (
        state.volume !== prev.volume ||
        state.isMuted !== prev.isMuted ||
        state.ambientMix !== prev.ambientMix
      ) {
        syncAmbientAudio(false)
      }
    })

    return () => {
      unsubscribe()
      stopAllAmbientAudio()
      document.title = DEFAULT_DOCUMENT_TITLE
    }
  }, [])
}
