"use client"

import { useState, useRef, useEffect } from "react"
import { motion, AnimatePresence } from "motion/react"
import { Palette, Droplets, Sparkles, Box, type LucideIcon } from "lucide-react"
import { useTimerStore, ThemeType } from "@/store/useTimerStore"
import { cn } from "@/lib/utils"
import useSound from "use-sound"

const themes: { id: ThemeType; name: string; icon: LucideIcon }[] = [
  { id: "zen", name: "Zen Ocean", icon: Droplets },
  { id: "enderman", name: "Enderman", icon: Box },
  { id: "galaxy", name: "Deep Galaxy", icon: Sparkles },
]

export function ThemeSelector() {
  const [isOpen, setIsOpen] = useState(false)
  const { theme, setTheme } = useTimerStore()
  const menuRef = useRef<HTMLDivElement>(null)
  
  const [playClick] = useSound("/sounds/click.mp3", { volume: 0.4 })

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  return (
    <div className="relative flex items-center justify-center" ref={menuRef}>
      <button
        onClick={() => { playClick(); setIsOpen(!isOpen); }}
        className="p-3 rounded-full hover:bg-white/10 transition-colors text-foreground/70"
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
            className="absolute bottom-full mb-2 w-48 rounded-2xl border border-white/10 bg-background/20 backdrop-blur-2xl p-2 shadow-2xl overflow-hidden"
          >
            <div className="flex flex-col gap-1">
              {themes.map((t) => {
                const Icon = t.icon
                const isActive = theme === t.id
                return (
                  <button
                    key={t.id}
                    onClick={() => {
                      if (!isActive) {
                        playClick()
                        setTheme(t.id)
                      }
                      setIsOpen(false)
                    }}
                    className={cn(
                      "flex items-center gap-3 w-full px-4 py-2.5 rounded-xl text-xs font-medium transition-all",
                      isActive
                        ? "bg-white/10 text-foreground"
                        : "text-foreground/50 hover:bg-white/5 hover:text-foreground"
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