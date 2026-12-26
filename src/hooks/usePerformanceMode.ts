"use client"

import { useSyncExternalStore } from "react"
import { useTimerStore } from "@/store/useTimerStore"

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)"

function subscribeReducedMotion(callback: () => void): () => void {
  if (typeof window === "undefined" || !window.matchMedia) {
    return () => {}
  }
  const mediaQuery = window.matchMedia(REDUCED_MOTION_QUERY)
  mediaQuery.addEventListener("change", callback)
  return () => mediaQuery.removeEventListener("change", callback)
}

function getReducedMotionSnapshot(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false
  return window.matchMedia(REDUCED_MOTION_QUERY).matches
}

function getReducedMotionServerSnapshot(): boolean {
  return false
}

export function useSystemReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot
  )
}

export function usePerformanceMode() {
  const preference = useTimerStore((state) => state.performanceMode)
  const setPerformanceMode = useTimerStore((state) => state.setPerformanceMode)
  const systemReducedMotion = useSystemReducedMotion()

  const isPerformanceMode =
    preference !== null ? preference : systemReducedMotion

  return {
    isPerformanceMode,
    systemReducedMotion,
    preference,
    setPerformanceMode,
  }
}
