"use client"

import React from "react"
import {
  MODE_LABELS,
  useTimerStore,
  type TimerMode,
} from "@/store/useTimerStore"
import { usePerformanceMode } from "@/hooks/usePerformanceMode"
import { useImmersiveIdle } from "@/hooks/useImmersiveIdle"
import { playStepSound } from "@/lib/audio"
import { cn } from "@/lib/utils"

const TIMER_MODES: TimerMode[] = ["focus", "shortBreak", "longBreak"]

export const ModeSelector = React.memo(function ModeSelector() {
  const mode = useTimerStore((state) => state.mode)
  const setMode = useTimerStore((state) => state.setMode)
  const { isPerformanceMode } = usePerformanceMode()
  const isImmersiveIdle = useImmersiveIdle()

  const activeIndex = Math.max(0, TIMER_MODES.indexOf(mode))

  return (
    <div
      data-immersive-idle={isImmersiveIdle ? "true" : "false"}
      className={cn(
        "absolute -top-18 sm:-top-20 md:-top-24 flex p-1 z-30 rounded-full border border-border-default shadow-surface transition-[opacity,background-color,border-color] duration-700 ease-out",
        "w-[min(296px,calc(100vw-2rem))] md:w-[328px]",
        isImmersiveIdle ? "opacity-15 hover:opacity-100" : "opacity-100",
        isPerformanceMode
          ? "bg-surface-glass-solid"
          : "bg-surface-glass backdrop-blur-md"
      )}
    >
      {/* Pure GPU transform sliding pill — avoids Framer Motion layoutId measurement */}
      <div className="pointer-events-none absolute inset-1" aria-hidden="true">
        <div
          className={cn(
            "h-full w-1/3 rounded-full border border-border-subtle bg-surface-active shadow-control will-change-transform",
            isPerformanceMode
              ? "transition-none"
              : "transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
          )}
          style={{
            transform: `translate3d(${activeIndex * 100}%, 0, 0)`,
          }}
        />
      </div>

      {TIMER_MODES.map((m) => {
        const isActive = mode === m
        return (
          <button
            key={m}
            type="button"
            aria-pressed={isActive}
            onClick={(e) => {
              e.stopPropagation()
              playStepSound()
              setMode(m)
            }}
            className={cn(
              "relative z-10 flex-1 flex items-center justify-center min-h-[44px] sm:min-h-[34px] py-2 sm:py-1.5 px-1 text-xs transition-[transform,color] duration-200 ease-out active:scale-[0.96] rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-ring",
              isActive
                ? "text-text-primary font-semibold"
                : "text-text-secondary font-medium hover:text-text-primary"
            )}
          >
            {MODE_LABELS[m]}
          </button>
        )
      })}
    </div>
  )
})
ModeSelector.displayName = "ModeSelector"
