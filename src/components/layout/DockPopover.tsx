"use client"

import React, { useEffect, useRef } from "react"
import { motion } from "framer-motion"
import { usePerformanceMode } from "@/hooks/usePerformanceMode"
import { cn } from "@/lib/utils"

interface DockPopoverProps {
  id: string
  ariaLabel: string
  role?: "dialog" | "menu" | "region"
  autoFocusFirst?: boolean
  className?: string
  children: React.ReactNode
}

/**
 * Shared popover shell anchored to NavigationDock's stable outer container
 * (outside DockIcon magnification). Guarantees explicit z-index, mobile viewport
 * bounds, and non-trapping keyboard focus handoff on keyboard open.
 */
export const DockPopover = React.memo(function DockPopover({
  id,
  ariaLabel,
  role = "region",
  autoFocusFirst = false,
  className,
  children,
}: DockPopoverProps) {
  const { isPerformanceMode } = usePerformanceMode()
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!autoFocusFirst || !panelRef.current) return
    const preferred = panelRef.current.querySelector<HTMLElement>(
      '[data-autofocus="true"]'
    )
    const fallback = panelRef.current.querySelector<HTMLElement>(
      'button:not([disabled]), input:not([disabled]), [tabindex="0"]'
    )
    ;(preferred ?? fallback)?.focus()
  }, [autoFocusFirst])

  return (
    <motion.div
      ref={panelRef}
      id={id}
      role={role}
      aria-label={ariaLabel}
      initial={isPerformanceMode ? false : { opacity: 0, y: 8, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={isPerformanceMode ? undefined : { opacity: 0, y: 6, scale: 0.96 }}
      transition={{ duration: 0.16, ease: "easeOut" }}
      className={cn(
        "tempo-dock-popover absolute bottom-full left-1/2 -translate-x-1/2 mb-3 z-[60] max-w-[calc(100vw-2rem)] max-h-[calc(100dvh-7.5rem-env(safe-area-inset-top)-env(safe-area-inset-bottom))] overflow-y-auto rounded-2xl border border-border-default text-text-primary shadow-popover will-change-transform",
        isPerformanceMode
          ? "bg-surface-elevated-solid"
          : "bg-surface-elevated backdrop-blur-md",
        className
      )}
    >
      {children}
    </motion.div>
  )
})
DockPopover.displayName = "DockPopover"
