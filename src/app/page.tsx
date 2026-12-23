"use client"

import { MotionConfig } from "framer-motion"
import { useTimerStore } from "@/store/useTimerStore"
import { usePerformanceMode } from "@/hooks/usePerformanceMode"
import { TimerDisplay } from "@/components/features/TimerDisplay"
import { SmoothCursor } from "@/components/ui/smooth-cursor"
import { BackgroundLayer } from "@/components/layout/BackgroundLayer"
import { NavigationDock } from "@/components/layout/NavigationDock"
import { getPageBackgroundClass } from "@/lib/theme"
import { cn } from "@/lib/utils"

export default function TempoUI() {
  const theme = useTimerStore((state) => state.theme)
  const isDark = useTimerStore((state) => state.isDark)
  const { isPerformanceMode } = usePerformanceMode()

  return (
    <MotionConfig reducedMotion={isPerformanceMode ? "always" : "user"}>
      <main
        className={cn(
          "relative h-screen w-full flex flex-col items-center justify-center overflow-hidden",
          isPerformanceMode ? "transition-none" : "transition-colors duration-500",
          getPageBackgroundClass(theme, isDark)
        )}
      >
        {/* Precision cursor disabled in performance mode or touch devices */}
        {!isPerformanceMode && <SmoothCursor />}

        {/* Isolated Modular Background system */}
        <BackgroundLayer />

        {/* Main Feature: Timer */}
        <div className="relative z-10 w-full flex justify-center">
          <TimerDisplay />
        </div>

        {/* Isolated Floating Interactive Dock */}
        <NavigationDock />
      </main>
    </MotionConfig>
  )
}
