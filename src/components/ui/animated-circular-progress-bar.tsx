"use client"

import React, { useEffect, useRef } from "react"
import { useTimerStore } from "@/store/useTimerStore"
import { getExactRemainingMs } from "@/lib/timerClock"
import { cn } from "@/lib/utils"

interface TimerProgressRingProps {
  gaugePrimaryColor: string
  gaugeSecondaryColor: string
  disableTransition?: boolean
  className?: string
}

const CIRCUMFERENCE = 2 * Math.PI * 45
const PERCENT_PX = CIRCUMFERENCE / 100

function applyCircleProgress(
  primaryEl: SVGCircleElement | null,
  secondaryEl: SVGCircleElement | null,
  percent: number,
  animateTransition: boolean
): void {
  const clamped = Math.min(100, Math.max(0, percent))
  const primaryLen = clamped * PERCENT_PX
  const secondaryPercent = Math.max(0, 90 - clamped)
  const secondaryLen = secondaryPercent * PERCENT_PX
  const transitionValue = animateTransition
    ? "stroke-dasharray 0.35s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.25s ease"
    : "none"

  if (primaryEl) {
    primaryEl.style.transition = transitionValue
    primaryEl.style.strokeDasharray = `${primaryLen.toFixed(3)} ${CIRCUMFERENCE.toFixed(3)}`
  }
  if (secondaryEl) {
    secondaryEl.style.transition = transitionValue
    secondaryEl.style.strokeDasharray = `${secondaryLen.toFixed(3)} ${CIRCUMFERENCE.toFixed(3)}`
    secondaryEl.style.opacity = secondaryPercent > 0.2 ? "1" : "0"
  }
}

/**
 * Fully isolated SVG progress ring. Never subscribes to `timeLeft` via React state,
 * so per-second ticks cause ZERO React/Zustand re-renders while rAF glides sub-pixel at 60 FPS:
 * - Freezes instantaneously on exact sub-pixel fraction when paused
 * - Resumes smoothly from that exact fraction without jumping
 * - Smoothly glides (350ms) on reset, mode switch, or duration update
 * - Pauses rAF in hidden tabs and immediately resyncs to real wall-clock time on return
 */
export const AnimatedCircularProgressBar = React.memo(
  function AnimatedCircularProgressBar({
    gaugePrimaryColor,
    gaugeSecondaryColor,
    disableTransition = false,
    className,
  }: TimerProgressRingProps) {
    const isRunning = useTimerStore((state) => state.isRunning)
    const mode = useTimerStore((state) => state.mode)
    const activeDurationMinutes = useTimerStore(
      (state) => state.durations[state.mode]
    )

    const primaryCircleRef = useRef<SVGCircleElement>(null)
    const secondaryCircleRef = useRef<SVGCircleElement>(null)
    const prevModeRef = useRef(mode)
    const prevDurationRef = useRef(activeDurationMinutes)

    const totalSeconds = Math.max(1, activeDurationMinutes * 60)

    // Imperative 60 FPS sub-pixel rAF glide while running
    useEffect(() => {
      if (!isRunning || disableTransition) return

      let rafId: number | null = null
      let active = true

      const paintCurrent = () => {
        const state = useTimerStore.getState()
        const denom = Math.max(1, state.durations[state.mode] * 60)
        const remainingSeconds = getExactRemainingMs(state.timeLeft) / 1000
        const percent = (remainingSeconds / denom) * 100
        applyCircleProgress(
          primaryCircleRef.current,
          secondaryCircleRef.current,
          percent,
          false
        )
      }

      const renderFrame = () => {
        if (!active) return
        paintCurrent()
        rafId = window.requestAnimationFrame(renderFrame)
      }

      const startLoop = () => {
        if (!active || document.visibilityState === "hidden") return
        if (rafId !== null) window.cancelAnimationFrame(rafId)
        paintCurrent()
        rafId = window.requestAnimationFrame(renderFrame)
      }

      const stopLoop = () => {
        if (rafId !== null) {
          window.cancelAnimationFrame(rafId)
          rafId = null
        }
      }

      const handleVisibilityChange = () => {
        if (document.visibilityState === "hidden") {
          stopLoop()
        } else {
          // Immediately snap to true wall-clock elapsed progress on tab return
          startLoop()
        }
      }

      startLoop()
      document.addEventListener("visibilitychange", handleVisibilityChange)

      return () => {
        active = false
        stopLoop()
        document.removeEventListener("visibilitychange", handleVisibilityChange)
      }
    }, [isRunning, disableTransition, totalSeconds])

    // Sync paused / reset / mode-switch / duration-change progress imperatively
    useEffect(() => {
      const syncFromStore = (allowSmoothGlide: boolean) => {
        const state = useTimerStore.getState()
        const denom = Math.max(1, state.durations[state.mode] * 60)
        const exactSeconds = getExactRemainingMs(state.timeLeft) / 1000
        const percent = (exactSeconds / denom) * 100
        applyCircleProgress(
          primaryCircleRef.current,
          secondaryCircleRef.current,
          percent,
          allowSmoothGlide && !disableTransition
        )
      }

      const modeOrDurationChanged =
        prevModeRef.current !== mode ||
        prevDurationRef.current !== activeDurationMinutes
      prevModeRef.current = mode
      prevDurationRef.current = activeDurationMinutes

      // On pause (isRunning -> false), freeze at exact sub-pixel with NO 350ms drift;
      // on mode switch or duration edit, glide smoothly.
      if (!isRunning || disableTransition) {
        syncFromStore(modeOrDurationChanged)
      }

      const unsubscribe = useTimerStore.subscribe((state, prev) => {
        if (state.isRunning && !disableTransition) return

        if (
          state.timeLeft !== prev.timeLeft ||
          state.mode !== prev.mode ||
          state.durations !== prev.durations
        ) {
          const isJump =
            state.mode !== prev.mode ||
            state.durations !== prev.durations ||
            Math.abs(state.timeLeft - prev.timeLeft) > 1
          syncFromStore(isJump)
        }
      })

      return unsubscribe
    }, [isRunning, mode, activeDurationMinutes, disableTransition])

    return (
      <div
        className={cn(
          "relative size-40 text-2xl font-semibold will-change-transform transform-gpu",
          className
        )}
      >
        <svg
          fill="none"
          className="size-full"
          strokeWidth="2"
          viewBox="0 0 100 100"
        >
          <circle
            ref={secondaryCircleRef}
            cx="50"
            cy="50"
            r="45"
            strokeWidth="10"
            strokeDashoffset="0"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{
              stroke: gaugeSecondaryColor,
              strokeDasharray: `0 ${CIRCUMFERENCE.toFixed(3)}`,
              opacity: 0,
              transform: "rotate(252deg) scaleY(-1)",
              transformOrigin: "50px 50px",
            }}
          />
          <circle
            ref={primaryCircleRef}
            cx="50"
            cy="50"
            r="45"
            strokeWidth="10"
            strokeDashoffset="0"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{
              stroke: gaugePrimaryColor,
              strokeDasharray: `${CIRCUMFERENCE.toFixed(3)} ${CIRCUMFERENCE.toFixed(3)}`,
              transform: "rotate(-90deg)",
              transformOrigin: "50px 50px",
            }}
          />
        </svg>
      </div>
    )
  }
)
AnimatedCircularProgressBar.displayName = "AnimatedCircularProgressBar"
