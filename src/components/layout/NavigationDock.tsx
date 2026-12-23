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
} from "lucide-react"
import { useTimerStore } from "@/store/useTimerStore"
import { usePerformanceMode } from "@/hooks/usePerformanceMode"
import { Dock, DockIcon } from "@/components/ui/dock"
import { ThemeSelector } from "@/components/features/ThemeSelector"
import { VolumePopover } from "@/components/features/VolumePopover"
import { SettingsModal } from "@/components/features/SettingsModal"
import { getThemeAccent } from "@/lib/theme"
import { playClickSound } from "@/lib/audio"
import {
  getNotificationPermission,
  isNotificationSupported,
  requestNotificationPermission,
  type BrowserNotificationPermission,
} from "@/lib/notifications"
import { cn } from "@/lib/utils"

const subscribeNoop = () => () => {}

export const NavigationDock = React.memo(function NavigationDock() {
  const theme = useTimerStore((state) => state.theme)
  const isDark = useTimerStore((state) => state.isDark)
  const volume = useTimerStore((state) => state.volume)
  const isMuted = useTimerStore((state) => state.isMuted)
  const notificationsEnabled = useTimerStore((state) => state.notificationsEnabled)
  const toggleColorMode = useTimerStore((state) => state.toggleColorMode)
  const setNotificationsEnabled = useTimerStore(
    (state) => state.setNotificationsEnabled
  )
  const { isPerformanceMode } = usePerformanceMode()

  const [isVolumeOpen, setIsVolumeOpen] = useState(false)
  const [isSettingsOpen, setIsSettingsOpen] = useState(false)
  const [permissionOverride, setPermissionOverride] =
    useState<BrowserNotificationPermission | null>(null)
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  const dockContainerRef = useRef<HTMLDivElement>(null)
  const toastTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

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
  const accent = getThemeAccent(theme)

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

  useEffect(() => {
    if (!isVolumeOpen) return

    const handleClickOutside = (event: MouseEvent) => {
      if (
        dockContainerRef.current &&
        !dockContainerRef.current.contains(event.target as Node)
      ) {
        setIsVolumeOpen(false)
      }
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsVolumeOpen(false)
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    window.addEventListener("keydown", handleKeyDown)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
      window.removeEventListener("keydown", handleKeyDown)
    }
  }, [isVolumeOpen])

  const handleCloseSettings = useCallback(() => {
    setIsSettingsOpen(false)
  }, [])

  const handleToggleNotifications = async () => {
    playClickSound()
    setIsVolumeOpen(false)

    if (isNotificationsActive) {
      setNotificationsEnabled(false)
      showToast("Notifications muted")
      return
    }

    if (!isNotificationSupported()) {
      setPermissionOverride("unsupported")
      setNotificationsEnabled(false)
      showToast("Notifications not supported in this browser")
      return
    }

    const currentPermission = getNotificationPermission()
    setPermissionOverride(currentPermission)

    if (currentPermission === "granted") {
      setNotificationsEnabled(true)
      showToast("Notifications enabled")
      return
    }

    if (currentPermission === "denied") {
      setNotificationsEnabled(false)
      showToast("Notifications blocked in browser settings")
      return
    }

    const requested = await requestNotificationPermission()
    setPermissionOverride(requested)

    if (requested === "granted") {
      setNotificationsEnabled(true)
      showToast("Notifications enabled")
    } else {
      setNotificationsEnabled(false)
      showToast("Notification permission declined")
    }
  }

  const VolumeIcon =
    effectiveVolume === 0 ? VolumeX : effectiveVolume < 0.5 ? Volume1 : Volume2

  return (
    <>
      <div
        ref={dockContainerRef}
        className="fixed bottom-10 left-1/2 -translate-x-1/2 z-50 will-change-transform"
      >
        {/* Subtle feedback pill for notifications */}
        <AnimatePresence>
          {toastMessage && !isVolumeOpen && (
            <motion.div
              initial={isPerformanceMode ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={isPerformanceMode ? { opacity: 0 } : { opacity: 0, y: 4, scale: 0.96 }}
              transition={{ duration: isPerformanceMode ? 0.1 : 0.16 }}
              role="status"
              aria-live="polite"
              className={cn(
                "pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-3 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-xs font-medium shadow-md",
                isDark
                  ? isPerformanceMode
                    ? "border-white/12 bg-zinc-950/95 text-white/90"
                    : "border-white/10 bg-zinc-950/85 backdrop-blur-md text-white/90"
                  : isPerformanceMode
                    ? "border-slate-200 bg-white/95 text-slate-800"
                    : "border-white/80 bg-white/90 backdrop-blur-md text-slate-800"
              )}
            >
              {toastMessage}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Extracted Volume Popover */}
        <AnimatePresence>{isVolumeOpen && <VolumePopover />}</AnimatePresence>

        <Dock
          direction="bottom"
          disableMagnification={isPerformanceMode}
          className={cn(
            "transition-colors duration-300 px-6 py-2 h-[64px]",
            isDark
              ? isPerformanceMode
                ? "bg-zinc-950/92 border-white/10"
                : "bg-white/[0.05] backdrop-blur-md border-white/[0.08]"
              : isPerformanceMode
                ? "bg-white/95 border-slate-200/80 shadow-md"
                : "bg-white/60 backdrop-blur-md border-white/70 shadow-md"
          )}
        >
          <DockIcon className="transition-transform active:scale-90">
            <button
              type="button"
              onClick={() => {
                playClickSound()
                toggleColorMode()
              }}
              aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
              title={isDark ? "Light mode" : "Dark mode"}
              className="p-2"
            >
              {isDark ? (
                <Sun className="text-amber-400 size-6" />
              ) : (
                <Moon className="text-slate-800 size-6" />
              )}
            </button>
          </DockIcon>

          <div
            className={cn(
              "w-[1px] h-8 mx-2 self-center transition-colors",
              isDark ? "bg-white/10" : "bg-black/10"
            )}
          />

          {/* Volume Control */}
          <DockIcon className="transition-transform active:scale-90">
            <button
              type="button"
              onClick={() => {
                playClickSound()
                setIsSettingsOpen(false)
                setIsVolumeOpen((prev) => !prev)
              }}
              aria-label="Volume settings"
              aria-expanded={isVolumeOpen}
              title={`Volume: ${volumePercent}%`}
              className={cn(
                "relative p-2 transition-colors",
                isVolumeOpen
                  ? accent.activeIcon
                  : isDark
                    ? "text-slate-200 hover:text-white"
                    : "text-slate-600 hover:text-slate-900"
              )}
            >
              <VolumeIcon size={22} />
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
                "relative p-2 transition-colors",
                isNotificationsActive
                  ? accent.activeIcon
                  : isDark
                    ? "text-slate-200 hover:text-white"
                    : "text-slate-600 hover:text-slate-900"
              )}
            >
              {isNotificationsActive ? (
                <Bell size={22} />
              ) : (
                <BellOff size={22} />
              )}
              {isNotificationsActive && (
                <span
                  className={cn(
                    "absolute top-1.5 right-1.5 size-1.5 rounded-full",
                    accent.dot
                  )}
                />
              )}
            </button>
          </DockIcon>

          {/* Timer Settings Modal Trigger */}
          <DockIcon className="transition-transform active:scale-90">
            <button
              type="button"
              onClick={() => {
                playClickSound()
                setIsVolumeOpen(false)
                setIsSettingsOpen(true)
              }}
              aria-label="Timer settings"
              aria-expanded={isSettingsOpen}
              title="Timer settings"
              className={cn(
                "p-2 transition-colors",
                isSettingsOpen
                  ? accent.activeIcon
                  : isDark
                    ? "text-slate-200 hover:text-white"
                    : "text-slate-600 hover:text-slate-900"
              )}
            >
              <Settings size={22} />
            </button>
          </DockIcon>

          <div
            className={cn(
              "w-[1px] h-8 mx-2 self-center transition-colors",
              isDark ? "bg-white/10" : "bg-black/10"
            )}
          />

          <DockIcon className="transition-transform active:scale-90 !w-auto">
            <div
              className={cn(
                "flex items-center justify-center transition-colors text-sm font-medium px-2",
                isDark
                  ? "text-slate-200 hover:text-white"
                  : "text-slate-600 hover:text-slate-900"
              )}
            >
              <ThemeSelector />
            </div>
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
