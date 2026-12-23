"use client"

import React from "react"
import { AnimatePresence, motion } from "framer-motion"
import { useTimerStore } from "@/store/useTimerStore"
import { usePerformanceMode } from "@/hooks/usePerformanceMode"
import { Ripple } from "@/components/ui/ripple"
import { Particles } from "@/components/ui/particles"
import { Meteors } from "@/components/ui/meteors"
import { DotPattern } from "@/components/ui/dot-pattern"

export const BackgroundLayer = React.memo(function BackgroundLayer() {
  const theme = useTimerStore((state) => state.theme)
  const isDark = useTimerStore((state) => state.isDark)
  const { isPerformanceMode } = usePerformanceMode()

  if (isPerformanceMode) {
    return (
      <div
        aria-hidden="true"
        className="absolute inset-0 z-0 pointer-events-none overflow-hidden contain-strict"
      >
        {theme === "zen" && (
          <Ripple
            staticOnly
            numCircles={4}
            mainCircleSize={260}
            mainCircleOpacity={isDark ? 0.22 : 0.26}
            className={isDark ? "text-sky-400" : "text-sky-500"}
          />
        )}

        {theme === "enderman" && (
          <div
            className="absolute inset-0"
            style={{
              background: isDark
                ? "radial-gradient(circle at 50% 45%, rgba(217, 70, 239, 0.12), transparent 62%)"
                : "radial-gradient(circle at 50% 45%, rgba(147, 51, 234, 0.10), transparent 62%)",
            }}
          />
        )}

        {theme === "galaxy" && (
          <DotPattern
            className={isDark ? "text-white/15" : "text-black/10"}
            width={60}
            height={60}
            cr={1}
          />
        )}
      </div>
    )
  }

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={`${theme}-${isDark ? "dark" : "light"}`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="absolute inset-0 z-0 pointer-events-none overflow-hidden will-change-[opacity] contain-strict"
      >
        {theme === "zen" && (
          <Ripple
            mainCircleSize={250}
            mainCircleOpacity={isDark ? 0.3 : 0.35}
            className={isDark ? "text-sky-400" : "text-sky-500"}
          />
        )}

        {theme === "enderman" && (
          <Particles
            color={isDark ? "#d8b4fe" : "#9333ea"}
            quantity={isDark ? 110 : 80}
            size={1}
            staticity={45}
            className="absolute inset-0 opacity-100"
          />
        )}

        {theme === "galaxy" && (
          <>
            <Meteors number={5} />
            <DotPattern
              glow
              className={isDark ? "text-white/25" : "text-black/10"}
              width={60}
              height={60}
              cr={1}
            />
          </>
        )}
      </motion.div>
    </AnimatePresence>
  )
})
BackgroundLayer.displayName = "BackgroundLayer"
