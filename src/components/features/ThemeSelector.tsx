"use client"

import React, { useState, useRef, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Palette, Droplets, Sparkles, Box, type LucideIcon } from "lucide-react"
import { useTimerStore, type ThemeType } from "@/store/useTimerStore"
import { usePerformanceMode } from "@/hooks/usePerformanceMode"
import { playClickSound } from "@/lib/audio"
import { cn } from "@/lib/utils"

const themes: { id: ThemeType; name: string; icon: LucideIcon }[] = [
  { id: "zen", name: "Zen Ocean", icon: Droplets },
  { id: "enderman", name: "Enderman", icon: Box },
  { id: "galaxy", name: "Deep Galaxy", icon: Sparkles },
]

export const ThemeSelector = React.memo(function ThemeSelector() {
  const [isOpen, setIsOpen] = useState(false)
  const theme = useTimerStore((state) => state.theme)
  const isDark = useTimerStore((state) => state.isDark)
  const setTheme = useTimerStore((state) => state.setTheme)
  const { isPerformanceMode } = usePerformanceMode()
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!isOpen) return

    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    window.addEventListener("keydown", handleKeyDown)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
      window.removeEventListener("keydown", handleKeyDown)
    }
  }, [isOpen])

  return (
    <div className="relative flex items-center justify-center" ref={menuRef}>
      <button
        type="button"
        onClick={() => {
          playClickSound()
          setIsOpen((prev) => !prev)
        }}
        aria-label="Select theme"
        aria-expanded={isOpen}
        title="Themes"
        className={cn(
          "p-3 rounded-full transition-colors",
          isDark
            ? "hover:bg-white/10 text-slate-200 hover:text-white"
            : "hover:bg-slate-900/10 text-slate-600 hover:text-slate-900"
        )}
      >
        <Palette size={20} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={isPerformanceMode ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: -12 }}
            exit={isPerformanceMode ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: 8 }}
            transition={{ duration: isPerformanceMode ? 0.1 : 0.16, ease: "easeOut" }}
            className={cn(
              "absolute bottom-full right-0 mb-2 w-48 rounded-2xl border p-2 shadow-lg overflow-hidden will-change-transform",
              isDark
                ? isPerformanceMode
                  ? "border-white/12 bg-zinc-950/95 text-white"
                  : "border-white/10 bg-zinc-950/88 backdrop-blur-md text-white"
                : isPerformanceMode
                  ? "border-slate-200 bg-white/95 text-slate-900"
                  : "border-white/80 bg-white/90 backdrop-blur-md text-slate-900"
            )}
          >
            <div className="flex flex-col gap-1">
              {themes.map((t) => {
                const Icon = t.icon
                const isActive = theme === t.id
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      if (!isActive) {
                        playClickSound()
                        setTheme(t.id)
                      }
                      setIsOpen(false)
                    }}
                    className={cn(
                      "flex items-center gap-3 w-full px-4 py-2.5 rounded-xl text-xs font-medium transition-colors",
                      isActive
                        ? isDark
                          ? "bg-white/15 text-white"
                          : "bg-slate-900/10 text-slate-900"
                        : isDark
                          ? "text-white/60 hover:bg-white/5 hover:text-white"
                          : "text-slate-600 hover:bg-slate-900/5 hover:text-slate-900"
                    )}
                  >
                    <Icon size={14} />
                    {t.name}
                  </button>
                )
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
})
ThemeSelector.displayName = "ThemeSelector"
