"use client"

import { useEffect, useSyncExternalStore } from "react"
import { useTimerStore } from "@/store/useTimerStore"

const IDLE_TIMEOUT_MS = 3500

let isIdleState = false
let idleTimer: ReturnType<typeof setTimeout> | null = null
let activeSubscribers = 0
let listenersAttached = false
let currentlyRunning = false
const listeners = new Set<() => void>()

function emitChange() {
  for (const listener of listeners) {
    listener()
  }
}

function setIdle(next: boolean) {
  if (isIdleState === next) return
  isIdleState = next
  emitChange()
}

function clearIdleTimer() {
  if (idleTimer !== null) {
    clearTimeout(idleTimer)
    idleTimer = null
  }
}

function armIdleTimer() {
  clearIdleTimer()
  if (!currentlyRunning) {
    setIdle(false)
    return
  }
  idleTimer = setTimeout(() => {
    idleTimer = null
    if (currentlyRunning) {
      setIdle(true)
    }
  }, IDLE_TIMEOUT_MS)
}

function handleUserActivity() {
  if (!currentlyRunning) return
  setIdle(false)
  armIdleTimer()
}

function attachListeners() {
  if (typeof window === "undefined" || listenersAttached) return
  listenersAttached = true
  window.addEventListener("pointermove", handleUserActivity, { passive: true })
  window.addEventListener("pointerdown", handleUserActivity, { passive: true })
  window.addEventListener("touchstart", handleUserActivity, { passive: true })
  window.addEventListener("keydown", handleUserActivity, { passive: true })
}

function detachListeners() {
  if (typeof window === "undefined" || !listenersAttached) return
  listenersAttached = false
  window.removeEventListener("pointermove", handleUserActivity)
  window.removeEventListener("pointerdown", handleUserActivity)
  window.removeEventListener("touchstart", handleUserActivity)
  window.removeEventListener("keydown", handleUserActivity)
  clearIdleTimer()
  isIdleState = false
}

function subscribe(callback: () => void): () => void {
  listeners.add(callback)
  activeSubscribers += 1
  if (activeSubscribers === 1) {
    attachListeners()
  }
  return () => {
    listeners.delete(callback)
    activeSubscribers = Math.max(0, activeSubscribers - 1)
    if (activeSubscribers === 0) {
      detachListeners()
    }
  }
}

function getSnapshot(): boolean {
  return isIdleState
}

function getServerSnapshot(): boolean {
  return false
}

/**
 * Returns true when the timer is running and the pointer/keyboard has been
 * inactive for 3.5 seconds. Restores immediately on any pointer/key activity.
 */
export function useImmersiveIdle(): boolean {
  const isRunning = useTimerStore((state) => state.isRunning)

  useEffect(() => {
    currentlyRunning = isRunning
    if (isRunning) {
      armIdleTimer()
    } else {
      clearIdleTimer()
      setIdle(false)
    }
  }, [isRunning])

  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}
