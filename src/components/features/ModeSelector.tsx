"use client"

import React from "react"
import {
  MODE_LABELS,
  useTimerStore,
  type TimerMode,
} from "@/store/useTimerStore"
import { usePerformanceMode } from "@/hooks/usePerformanceMode"
import { playClickSound } from "@/lib/audio"
import { cn } from "@/lib/utils"

const TIMER_MODES: TimerMode[] = ["focus", "shortBreak", "longBreak"]

export const ModeSelector = React.memo(function ModeSelector() {
  const mode = useTimerStore((state) => state.mode)
  const isDark = useTimerStore((state) => state.isDark)
  const setMode = useTimerStore((state) => state.setMode)
  const { isPerformanceMode } = usePerformanceMode()

  const activeIndex = Math.max(0, TIMER_MODES.indexOf(mode))

  return (
    <div
      className={cn(
        "absolute -top-20 md:-top-24 flex p-1 z-30 rounded-full transition-colors duration-300",
        "w-[290px] md:w-[320px]",
        isDark
          ? isPerformanceMode
            ? "bg-zinc-900/90 border border-white/10"
            : "bg-white/[0.05] backdrop-blur-md border border-white/[0.08]"
          : isPerformanceMode
            ? "bg-white/95 border border-slate-200/80 shadow-sm"
            : "bg-white/60 backdrop-blur-md border border-white/70 shadow-sm"
      )}
    >
      {/* Pure GPU transform sliding pill — avoids Framer Motion layoutId measurement */}
      <div className="pointer-events-none absolute inset-1" aria-hidden="true">
        <div
          className={cn(
            "h-full w-1/3 rounded-full shadow-sm will-change-transform",
            isPerformanceMode
              ? "transition-none"
              : "transition-transform duration-200 ease-out",
            isDark ? "bg-white/12 border border-white/10" : "bg-white/80"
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
            onClick={(e) => {
              e.stopPropagation()
              playClickSound()
              setMode(m)
            }}
            className={cn(
              "relative z-10 flex-1 flex items-center justify-center py-1.5 text-xs font-medium transition-colors duration-200 rounded-full",
              isActive
                ? isDark
                  ? "text-white font-bold"
                  : "text-slate-900 font-bold"
                : isDark
                  ? "text-slate-300 hover:text-white"
                  : "text-slate-600 hover:text-slate-900"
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
