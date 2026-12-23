"use client"

import { useEffect, useRef } from "react"
import { MODE_LABELS, useTimerStore } from "@/store/useTimerStore"
import { playAlarmSound, registerAudioUnlockListeners } from "@/lib/audio"
import { sendCycleNotification } from "@/lib/notifications"

const DEFAULT_DOCUMENT_TITLE = "Tempo UI — Minimalist Pomodoro Timer"

/**
 * Encapsulates wall-clock countdown ticking, cycle transitions, audio unlock
 * registration, and dynamic browser tab title updates.
 */
export function useTimerEngine(): void {
  const isRunning = useTimerStore((state) => state.isRunning)
  const mode = useTimerStore((state) => state.mode)
  const setTimeLeft = useTimerStore((state) => state.setTimeLeft)

  const endTimeRef = useRef<number | null>(null)
  const lastExpectedTimeLeftRef = useRef<number>(0)

  // Unlock AudioContext on first user interaction anywhere in the app (iOS/Safari)
  useEffect(() => {
    return registerAudioUnlockListeners()
  }, [])

  // Accurate wall-clock countdown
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

  // Dynamic browser tab title subscribed imperatively so it never adds React re-renders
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
    })

    return () => {
      unsubscribe()
      document.title = DEFAULT_DOCUMENT_TITLE
    }
  }, [])
}
