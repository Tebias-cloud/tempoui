"use client"

import { useTimerStore } from "@/store/useTimerStore"
import { Ripple } from "@/components/ui/ripple"
import { Particles } from "@/components/ui/particles"
import { Meteors } from "@/components/ui/meteors"
import { DotPattern } from "@/components/ui/dot-pattern"
import { motion, AnimatePresence } from "framer-motion"
import { cn } from "@/lib/utils"

export function BackgroundLayer() {
  const { theme, isDark } = useTimerStore()

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={theme + (isDark ? 'dark' : 'light')}
        initial={{ opacity: 0, scale: 1.05 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
        className="absolute inset-0 z-0 pointer-events-none overflow-hidden"
      >
        {theme === 'zen' && (
          <Ripple 
            mainCircleSize={250} 
            mainCircleOpacity={isDark ? 0.35 : 0.4} 
            className={isDark ? "text-sky-400" : "text-sky-500"} 
          />
        )}
        
        {theme === 'enderman' && (
          <Particles 
            color={isDark ? "#d8b4fe" : "#9333ea"} 
            quantity={isDark ? 250 : 150} 
            size={1} 
            staticity={40} 
            className="absolute inset-0 opacity-100" 
          />
        )}

        {theme === 'galaxy' && (
          <>
            <Meteors number={6} /> 
            <DotPattern 
              glow 
              className={isDark ? "text-white/25" : "text-black/5"} 
              width={60} 
              height={60} 
              cr={1} 
            />
          </>
        )}
      </motion.div>
    </AnimatePresence>
  )
}
