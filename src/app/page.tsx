"use client"

import { useTimerStore } from "@/store/useTimerStore"
import { TimerDisplay } from "@/components/features/TimerDisplay"
import { SmoothCursor } from "@/components/ui/smooth-cursor"
import { BackgroundLayer } from "@/components/layout/BackgroundLayer"
import { NavigationDock } from "@/components/layout/NavigationDock"
import { cn } from "@/lib/utils"

export default function TempoUI() {
  const { theme, isDark } = useTimerStore()

  const getBgClass = () => {
    if (theme === 'zen') return isDark ? 'bg-[#030712]' : 'bg-[#f8fafc]'
    if (theme === 'enderman') return isDark ? 'bg-[#0a0014]' : 'bg-[#faf5ff]'
    return isDark ? 'bg-black' : 'bg-white' 
  }

  return (
    <main className={cn(
      "relative h-screen w-full flex flex-col items-center justify-center transition-colors duration-1000 overflow-hidden",
      getBgClass()
    )}>
      {/* Precision cursor for better UX */}
      <SmoothCursor />

      {/* Modular Background system */}
      <BackgroundLayer />

      {/* Main Feature: Timer */}
      <div className="relative z-10 w-full flex justify-center">
        <TimerDisplay />
      </div>

      {/* Floating Interactive Dock */}
      <NavigationDock />
    </main>
  )
}