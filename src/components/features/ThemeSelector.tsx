"use client"

import { useState, useRef, useEffect } from "react"
import { motion, AnimatePresence } from "motion/react"
import { Palette, Droplets, Sparkles, Box, type LucideIcon } from "lucide-react"
import { useTimerStore, ThemeType } from "@/store/useTimerStore"
import { playClickSound } from "@/lib/audio"
import { cn } from "@/lib/utils"

const themes: { id: ThemeType; name: string; icon: LucideIcon }[] = [
  { id: "zen", name: "Zen Ocean", icon: Droplets },
  { id: "enderman", name: "Enderman", icon: Box },
  { id: "galaxy", name: "Deep Galaxy", icon: Sparkles },
]

export function ThemeSelector() {
  const [isOpen, setIsOpen] = useState(false)
  const { theme, isDark, setTheme } = useTimerStore()
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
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
  }, [])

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
            initial={{ opacity: 0, scale: 0.9, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: -15 }}
            exit={{ opacity: 0, scale: 0.9, y: 10 }}
            transition={{ type: "spring", stiffness: 400, damping: 25 }}
            className={cn(
              "absolute bottom-full right-0 mb-2 w-48 rounded-2xl border p-2 shadow-2xl backdrop-blur-2xl overflow-hidden",
              isDark
                ? "border-white/10 bg-zinc-950/85 text-white"
                : "border-white/80 bg-white/90 text-slate-900"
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
                      "flex items-center gap-3 w-full px-4 py-2.5 rounded-xl text-xs font-medium transition-all",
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
}
