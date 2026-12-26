"use client"

import React, { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react"
import { AnimatePresence, motion } from "framer-motion"
import {
  Sun,
  Moon,
  Volume2,
  Volume1,
  VolumeX,
  Bell,
  BellOff,
  Settings,
  Palette,
} from "lucide-react"
import { useTimerStore } from "@/store/useTimerStore"
import { usePerformanceMode } from "@/hooks/usePerformanceMode"
import { useImmersiveIdle } from "@/hooks/useImmersiveIdle"
import { Dock, DockIcon } from "@/components/ui/dock"
import { DockPopover } from "@/components/layout/DockPopover"
import { ThemeSelector } from "@/components/features/ThemeSelector"
import { VolumePopover } from "@/components/features/VolumePopover"
import { SettingsModal } from "@/components/features/SettingsModal"
import { playStepSound, playToggleSound } from "@/lib/audio"
import {
  getNotificationPermission,
  isNotificationSupported,
  requestNotificationPermission,
  type BrowserNotificationPermission,
} from "@/lib/notifications"
import { cn } from "@/lib/utils"

type ActiveOverlay = "none" | "volume" | "theme" | "settings"

const subscribeNoop = () => () => {}

export const NavigationDock = React.memo(function NavigationDock() {
  const isDark = useTimerStore((state) => state.isDark)
  const volume = useTimerStore((state) => state.volume)
  const isMuted = useTimerStore((state) => state.isMuted)
  const notificationsEnabled = useTimerStore((state) => state.notificationsEnabled)
  const toggleColorMode = useTimerStore((state) => state.toggleColorMode)
  const setNotificationsEnabled = useTimerStore(
    (state) => state.setNotificationsEnabled
  )
  const { isPerformanceMode } = usePerformanceMode()
  const isImmersiveIdle = useImmersiveIdle()

  const [activeOverlay, setActiveOverlay] = useState<ActiveOverlay>("none")
  const [popoverAutoFocus, setPopoverAutoFocus] = useState(false)
  const [isDockFocused, setIsDockFocused] = useState(false)
  const [permissionOverride, setPermissionOverride] =
    useState<BrowserNotificationPermission | null>(null)
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  const dockContainerRef = useRef<HTMLDivElement>(null)
  const volumeTriggerRef = useRef<HTMLButtonElement>(null)
  const themeTriggerRef = useRef<HTMLButtonElement>(null)
  const settingsTriggerRef = useRef<HTMLButtonElement>(null)
  const toastTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const isVolumeOpen = activeOverlay === "volume"
  const isThemeOpen = activeOverlay === "theme"
  const isSettingsOpen = activeOverlay === "settings"
  const isPopoverOpen = isVolumeOpen || isThemeOpen

  // Never dim Dock while any popover/modal is open OR while Dock has keyboard focus
  const shouldDimDock =
    isImmersiveIdle && activeOverlay === "none" && !isDockFocused

  const isClient = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false
  )

  const browserPermission: BrowserNotificationPermission =
    permissionOverride ?? (isClient ? getNotificationPermission() : "default")

  const isNotificationsActive =
    notificationsEnabled && browserPermission === "granted"

  const effectiveVolume = isMuted ? 0 : volume
  const volumePercent = Math.round(effectiveVolume * 100)

  const showToast = useCallback((message: string) => {
    setToastMessage(message)
    if (toastTimeoutRef.current) {
      clearTimeout(toastTimeoutRef.current)
    }
    toastTimeoutRef.current = setTimeout(() => {
      setToastMessage(null)
    }, 3000)
  }, [])

  useEffect(() => {
    return () => {
      if (toastTimeoutRef.current) {
        clearTimeout(toastTimeoutRef.current)
      }
    }
  }, [])

  const restoreTriggerFocus = useCallback((overlay: ActiveOverlay) => {
    if (overlay === "volume") volumeTriggerRef.current?.focus()
    else if (overlay === "theme") themeTriggerRef.current?.focus()
    else if (overlay === "settings") settingsTriggerRef.current?.focus()
  }, [])

  // Unified outside pointerdown (mouse + touch) and Escape handler for popovers
  useEffect(() => {
    if (!isPopoverOpen) return

    const handlePointerDownOutside = (event: PointerEvent) => {
      if (
        dockContainerRef.current &&
        !dockContainerRef.current.contains(event.target as Node)
      ) {
        setActiveOverlay("none")
      }
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault()
        const closing = activeOverlay
        setActiveOverlay("none")
        restoreTriggerFocus(closing)
      }
    }

    document.addEventListener("pointerdown", handlePointerDownOutside)
    window.addEventListener("keydown", handleKeyDown)
    return () => {
      document.removeEventListener("pointerdown", handlePointerDownOutside)
      window.removeEventListener("keydown", handleKeyDown)
    }
  }, [isPopoverOpen, activeOverlay, restoreTriggerFocus])

  const togglePopover = useCallback(
    (target: "volume" | "theme", openedByKeyboard: boolean) => {
      playStepSound()
      setActiveOverlay((prev) => {
        if (prev === target) {
          setPopoverAutoFocus(false)
          return "none"
        }
        setPopoverAutoFocus(openedByKeyboard)
        return target
      })
    },
    []
  )

  const handleCloseTheme = useCallback(
    (shouldRestoreFocus: boolean) => {
      setActiveOverlay("none")
      if (shouldRestoreFocus) {
        themeTriggerRef.current?.focus()
      }
    },
    []
  )

  const handleCloseSettings = useCallback(() => {
    setActiveOverlay("none")
    settingsTriggerRef.current?.focus()
  }, [])

  const handleToggleNotifications = async () => {
    setActiveOverlay("none")

    if (isNotificationsActive) {
      playToggleSound(false)
      setNotificationsEnabled(false)
      showToast("Notifications muted")
      return
    }

    if (!isNotificationSupported()) {
      playStepSound()
      setPermissionOverride("unsupported")
      setNotificationsEnabled(false)
      showToast("Notifications not supported in this browser")
      return
    }

    const currentPermission = getNotificationPermission()
    setPermissionOverride(currentPermission)

    if (currentPermission === "granted") {
      playToggleSound(true)
      setNotificationsEnabled(true)
      showToast("Notifications enabled")
      return
    }

    if (currentPermission === "denied") {
      playStepSound()
      setNotificationsEnabled(false)
      showToast("Notifications blocked in browser settings")
      return
    }

    playStepSound()
    const requested = await requestNotificationPermission()
    setPermissionOverride(requested)

    if (requested === "granted") {
      playToggleSound(true)
      setNotificationsEnabled(true)
      showToast("Notifications enabled")
    } else {
      setNotificationsEnabled(false)
      showToast("Notification permission declined")
    }
  }

  const VolumeIcon =
    effectiveVolume === 0 ? VolumeX : effectiveVolume < 0.5 ? Volume1 : Volume2

  const activePopoverNode = isVolumeOpen ? (
    <DockPopover
      key="volume-popover"
      id="dock-volume-popover"
      ariaLabel="Audio and soundscape settings"
      role="region"
      autoFocusFirst={popoverAutoFocus}
      className="w-[min(18rem,calc(100vw-2rem))] p-4"
    >
      <VolumePopover />
    </DockPopover>
  ) : isThemeOpen ? (
    <DockPopover
      key="theme-popover"
      id="dock-theme-popover"
      ariaLabel="Theme selection"
      role="menu"
      autoFocusFirst={popoverAutoFocus}
      className="w-[min(14.5rem,calc(100vw-2rem))] p-1.5"
    >
      <ThemeSelector onClose={handleCloseTheme} />
    </DockPopover>
  ) : null

  return (
    <>
      <div
        ref={dockContainerRef}
        data-immersive-idle={shouldDimDock ? "true" : "false"}
        onFocusCapture={() => setIsDockFocused(true)}
        onBlurCapture={(event) => {
          if (
            dockContainerRef.current &&
            !dockContainerRef.current.contains(event.relatedTarget as Node | null)
          ) {
            setIsDockFocused(false)
          }
        }}
        className={cn(
          "tempo-dock-container fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] sm:bottom-10 left-1/2 -translate-x-1/2 z-50 max-w-[calc(100vw-1rem)] will-change-[opacity] transition-opacity duration-700 ease-out",
          shouldDimDock ? "opacity-15 hover:opacity-100" : "opacity-100"
        )}
      >
        {/* Subtle feedback pill for notifications */}
        <AnimatePresence>
          {toastMessage && !isPopoverOpen && (
            <motion.div
              initial={isPerformanceMode ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={isPerformanceMode ? { opacity: 0 } : { opacity: 0, y: 4, scale: 0.96 }}
              transition={{ duration: isPerformanceMode ? 0.1 : 0.16 }}
              role="status"
              aria-live="polite"
              className={cn(
                "pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-3 z-[60] max-w-[calc(100vw-2rem)] truncate rounded-full border border-border-default px-3.5 py-1.5 text-xs font-medium text-text-primary shadow-popover",
                isPerformanceMode
                  ? "bg-surface-elevated-solid"
                  : "bg-surface-elevated backdrop-blur-md"
              )}
            >
              {toastMessage}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Unified, mutually exclusive DockPopover anchored outside DockIcon */}
        {isPerformanceMode ? (
          activePopoverNode
        ) : (
          <AnimatePresence mode="wait">{activePopoverNode}</AnimatePresence>
        )}

        <Dock
          direction="middle"
          iconSize={44}
          disableMagnification={isPerformanceMode}
          className={cn(
            "transition-colors duration-300 px-2.5 sm:px-5 py-2 h-[64px] gap-1 sm:gap-2 border-border-default shadow-surface",
            isPerformanceMode
              ? "bg-surface-glass-solid"
              : "bg-surface-glass backdrop-blur-md"
          )}
        >
          {/* Color Mode Toggle — CSS dark variant prevents icon flicker on reload */}
          <DockIcon className="transition-transform active:scale-90">
            <button
              type="button"
              onClick={() => {
                playToggleSound(!isDark)
                toggleColorMode()
              }}
              aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
              title={isDark ? "Light mode" : "Dark mode"}
              className="group/mode inline-flex min-w-[44px] min-h-[44px] items-center justify-center rounded-full transition-[transform,background-color] duration-150 ease-out hover:bg-surface-hover active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-ring"
            >
              <Sun className="hidden dark:block text-sun size-[22px] transition-transform duration-200 ease-out group-hover/mode:rotate-12" />
              <Moon className="block dark:hidden text-text-primary size-[22px] transition-transform duration-200 ease-out group-hover/mode:-rotate-12" />
            </button>
          </DockIcon>

          <div className="w-px h-7 mx-0.5 sm:mx-1.5 self-center bg-border-subtle" />

          {/* Volume Control */}
          <DockIcon className="transition-transform active:scale-90">
            <button
              ref={volumeTriggerRef}
              type="button"
              onClick={(e) => togglePopover("volume", e.detail === 0)}
              aria-label="Volume settings"
              aria-expanded={isVolumeOpen}
              aria-controls="dock-volume-popover"
              aria-haspopup="true"
              title={`Audio & Soundscape (${volumePercent}% · M to mute)`}
              className={cn(
                "relative inline-flex min-w-[44px] min-h-[44px] items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-ring",
                isVolumeOpen
                  ? "bg-surface-hover text-accent"
                  : "text-text-secondary hover:bg-surface-hover hover:text-text-primary"
              )}
            >
              <VolumeIcon size={21} />
            </button>
          </DockIcon>

          {/* Browser Notifications Toggle */}
          <DockIcon className="transition-transform active:scale-90">
            <button
              type="button"
              onClick={() => void handleToggleNotifications()}
              aria-label={
                isNotificationsActive
                  ? "Disable notifications"
                  : "Enable notifications"
              }
              aria-pressed={isNotificationsActive}
              title={
                isNotificationsActive
                  ? "Notifications on"
                  : "Notifications off"
              }
              className={cn(
                "relative inline-flex min-w-[44px] min-h-[44px] items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-ring",
                isNotificationsActive
                  ? "text-accent hover:bg-surface-hover"
                  : "text-text-secondary hover:bg-surface-hover hover:text-text-primary"
              )}
            >
              {isNotificationsActive ? (
                <Bell size={21} />
              ) : (
                <BellOff size={21} />
              )}
              {isNotificationsActive && (
                <span className="absolute top-2 right-2 size-1.5 rounded-full bg-accent" />
              )}
            </button>
          </DockIcon>

          {/* Timer Settings Modal Trigger */}
          <DockIcon className="transition-transform active:scale-90">
            <button
              ref={settingsTriggerRef}
              type="button"
              onClick={() => {
                playStepSound()
                setActiveOverlay("settings")
              }}
              aria-label="Timer settings"
              aria-expanded={isSettingsOpen}
              title="Timer settings"
              className={cn(
                "inline-flex min-w-[44px] min-h-[44px] items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-ring",
                isSettingsOpen
                  ? "bg-surface-hover text-accent"
                  : "text-text-secondary hover:bg-surface-hover hover:text-text-primary"
              )}
            >
              <Settings size={21} />
            </button>
          </DockIcon>

          <div className="w-px h-7 mx-0.5 sm:mx-1.5 self-center bg-border-subtle" />

          {/* Theme Selector Trigger (panel anchored via unified DockPopover) */}
          <DockIcon className="transition-transform active:scale-90">
            <button
              ref={themeTriggerRef}
              type="button"
              onClick={(e) => togglePopover("theme", e.detail === 0)}
              aria-label="Select theme"
              aria-expanded={isThemeOpen}
              aria-controls="dock-theme-popover"
              aria-haspopup="menu"
              title="Themes"
              className={cn(
                "inline-flex min-w-[44px] min-h-[44px] items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-ring",
                isThemeOpen
                  ? "bg-surface-hover text-accent"
                  : "text-text-secondary hover:bg-surface-hover hover:text-text-primary"
              )}
            >
              <Palette size={21} />
            </button>
          </DockIcon>
        </Dock>
      </div>

      {isPerformanceMode ? (
        isSettingsOpen && <SettingsModal onClose={handleCloseSettings} />
      ) : (
        <AnimatePresence>
          {isSettingsOpen && (
            <SettingsModal
              key="settings-modal"
              onClose={handleCloseSettings}
            />
          )}
        </AnimatePresence>
      )}
    </>
  )
})
NavigationDock.displayName = "NavigationDock"
