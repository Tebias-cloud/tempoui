"use client"

import { useEffect } from "react"
import { MotionConfig } from "framer-motion"
import { useTimerStore } from "@/store/useTimerStore"
import { usePerformanceMode } from "@/hooks/usePerformanceMode"
import { TimerDisplay } from "@/components/features/TimerDisplay"
import { ModeSelector } from "@/components/features/ModeSelector"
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
          "tempo-shell relative min-h-dvh w-full flex flex-col items-center justify-center overflow-x-hidden overflow-y-hidden bg-canvas text-text-primary pt-[max(1rem,env(safe-area-inset-top))] pb-[calc(5.75rem+env(safe-area-inset-bottom))] sm:pb-28",
          isPerformanceMode ? "transition-none" : "transition-colors duration-300"
        )}
      >
        {/* Isolated Modular Background system */}
        <BackgroundLayer />

        {/* Static ultra-fine film grain (2-3% opacity, cached SVG tile, 0 GPU cost) */}
        <div aria-hidden="true" className="film-grain-layer" />

        {/* Responsive Stage: vertical stack in portrait/desktop, 2-column grid in short landscape */}
        <div className="tempo-stage relative z-10 w-full flex flex-col items-center justify-center gap-6 sm:gap-8 md:gap-9">
          <div className="tempo-mode-slot flex justify-center">
            <ModeSelector />
          </div>

          <div className="tempo-timer-slot flex justify-center">
            <TimerDisplay />
          </div>

          <div className="tempo-dock-slot">
            <NavigationDock />
          </div>
        </div>
      </main>
    </MotionConfig>
  )
}
