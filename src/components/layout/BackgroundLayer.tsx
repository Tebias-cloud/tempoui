"use client"

import React, { useSyncExternalStore } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { useTimerStore } from "@/store/useTimerStore"
import { usePerformanceMode } from "@/hooks/usePerformanceMode"
import { AmbientBiomes } from "@/components/layout/AmbientBiomes"
import { cn } from "@/lib/utils"

const subscribeNoop = () => () => {}

export const BackgroundLayer = React.memo(function BackgroundLayer() {
  const theme = useTimerStore((state) => state.theme)
  const isDark = useTimerStore((state) => state.isDark)
  const isRunning = useTimerStore((state) => state.isRunning)
  const { isPerformanceMode } = usePerformanceMode()

  // Wait for client mount so persisted theme renders directly without SSR flash
  const isClient = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false
  )

  if (!isClient) {
    return (
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-canvas"
      />
    )
  }

  if (isPerformanceMode) {
    return (
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-canvas"
      >
        <AmbientBiomes theme={theme} animate={false} isRunning={false} />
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
        transition={{ duration: 0.45, ease: "easeOut" }}
        className="fixed inset-0 z-0 pointer-events-none overflow-hidden will-change-[opacity]"
      >
        <div
          className={cn(
            "absolute inset-0",
            isRunning && theme !== "paper" && "animate-ambient-breath"
          )}
        >
          <AmbientBiomes theme={theme} animate isRunning={isRunning} />
        </div>
      </motion.div>
    </AnimatePresence>
  )
})
BackgroundLayer.displayName = "BackgroundLayer"
