/**
 * Module-level high-resolution timer clock anchor.
 * Allows the SVG progress ring to glide at 60 FPS imperatively via rAF
 * with exact pause freeze, seamless resume, clean reset/mode recalculation,
 * and instant background-tab resync — all with 0 React/Zustand re-renders.
 */

let activeEndTimeMs: number | null = null
let pausedRemainingMs: number | null = null

export function startTimerClock(fallbackSeconds: number): number {
  const effectiveRemainingMs =
    pausedRemainingMs !== null &&
    Math.ceil(pausedRemainingMs / 1000) === fallbackSeconds
      ? pausedRemainingMs
      : fallbackSeconds * 1000

  activeEndTimeMs = Date.now() + effectiveRemainingMs
  pausedRemainingMs = null
  return activeEndTimeMs
}

export function ensureTimerClockStarted(fallbackSeconds: number): number {
  if (activeEndTimeMs !== null) {
    return activeEndTimeMs
  }
  return startTimerClock(fallbackSeconds)
}

export function syncTimerClock(exactSeconds: number): number {
  activeEndTimeMs = Date.now() + exactSeconds * 1000
  pausedRemainingMs = null
  return activeEndTimeMs
}

export function pauseTimerClock(): void {
  if (activeEndTimeMs !== null) {
    pausedRemainingMs = Math.max(0, activeEndTimeMs - Date.now())
  }
  activeEndTimeMs = null
}

export function resetTimerClock(): void {
  activeEndTimeMs = null
  pausedRemainingMs = null
}

export function getExactRemainingMs(fallbackSeconds: number): number {
  if (activeEndTimeMs !== null) {
    return Math.max(0, activeEndTimeMs - Date.now())
  }
  if (
    pausedRemainingMs !== null &&
    Math.ceil(pausedRemainingMs / 1000) === fallbackSeconds
  ) {
    return pausedRemainingMs
  }
  return Math.max(0, fallbackSeconds * 1000)
}
