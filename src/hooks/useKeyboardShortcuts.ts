"use client"

import { useEffect } from "react"
import { useTimerStore } from "@/store/useTimerStore"
import {
  playPauseSound,
  playStartSound,
  playStepSound,
  playToggleSound,
  syncAmbientAudio,
  unlockAudioContext,
} from "@/lib/audio"

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  const tag = target.tagName
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return true
  if (target.isContentEditable) return true
  return false
}

/**
 * Global keyboard shortcuts for tactile hands-free control:
 * - Space: Play / Pause
 * - R: Reset timer
 * - M: Toggle mute
 */
export function useKeyboardShortcuts(): void {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.repeat || event.metaKey || event.ctrlKey || event.altKey) {
        return
      }
      if (isEditableTarget(event.target)) {
        return
      }

      if (event.code === "Space") {
        event.preventDefault()
        unlockAudioContext()
        const state = useTimerStore.getState()
        const willStart = !state.isRunning
        state.toggleTimer()
        if (willStart) {
          playStartSound()
        } else {
          playPauseSound()
        }
        syncAmbientAudio(true)
        return
      }

      const key = event.key.toLowerCase()
      if (key === "r") {
        event.preventDefault()
        unlockAudioContext()
        useTimerStore.getState().resetTimer()
        playStepSound()
        return
      }

      if (key === "m") {
        event.preventDefault()
        unlockAudioContext()
        const state = useTimerStore.getState()
        const willUnmute = state.isMuted
        state.toggleMute()
        syncAmbientAudio(true)
        if (willUnmute) {
          playToggleSound(true)
        }
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [])
}
