"use client"

import { useEffect } from "react"
import { MotionConfig } from "framer-motion"
import { useTimerStore } from "@/store/useTimerStore"
import { usePerformanceMode } from "@/hooks/usePerformanceMode"
import { TimerDisplay } from "@/components/features/TimerDisplay"
import { BackgroundLayer } from "@/components/layout/BackgroundLayer"
import { NavigationDock } from "@/components/layout/NavigationDock"
import { applyThemeToDocument } from "@/lib/theme"
import { cn } from "@/lib/utils"

export default function TempoUI() {
  const { isPerformanceMode } = usePerformanceMode()

  // Sync persisted DOM attributes and unlock smooth transitions after first paint
  useEffect(() => {
    const { theme, isDark } = useTimerStore.getState()
    applyThemeToDocument(theme, isDark)
    const rafId = window.requestAnimationFrame(() => {
      document.documentElement.dataset.hydrated = "true"
    })
    return () => window.cancelAnimationFrame(rafId)
  }, [])

  return (
    <MotionConfig reducedMotion={isPerformanceMode ? "always" : "user"}>
      <main
        className={cn(
          "relative min-h-dvh w-full flex flex-col items-center justify-center overflow-x-hidden overflow-y-hidden bg-canvas text-text-primary pt-[max(1rem,env(safe-area-inset-top))] pb-[calc(5.75rem+env(safe-area-inset-bottom))] md:pt-0 md:pb-0",
          isPerformanceMode ? "transition-none" : "transition-colors duration-300"
        )}
      >
        {/* Isolated Modular Background system */}
        <BackgroundLayer />

        {/* Static ultra-fine film grain (2-3% opacity, cached SVG tile, 0 GPU cost) */}
        <div aria-hidden="true" className="film-grain-layer" />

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
