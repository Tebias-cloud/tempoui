"use client"

import { useEffect, useRef, useState, useSyncExternalStore } from "react"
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
import { useTimerStore, type ThemeType } from "@/store/useTimerStore"
import { Dock, DockIcon } from "@/components/ui/dock"
import { ThemeSelector } from "@/components/features/ThemeSelector"
import { SettingsModal } from "@/components/features/SettingsModal"
import { playClickSound, unlockAudioContext } from "@/lib/audio"
import {
  getNotificationPermission,
  isNotificationSupported,
  requestNotificationPermission,
  type BrowserNotificationPermission,
} from "@/lib/notifications"
import { cn } from "@/lib/utils"

const subscribeNoop = () => () => {}

function getThemeAccentColor(theme: ThemeType) {
  if (theme === "enderman") {
    return {
      dot: "bg-fuchsia-400 shadow-[0_0_8px_rgba(232,121,249,0.8)]",
      slider: "accent-fuchsia-400",
      activeIcon: "text-fuchsia-400",
    }
  }
  if (theme === "galaxy") {
    return {
      dot: "bg-orange-400 shadow-[0_0_8px_rgba(251,146,60,0.8)]",
      slider: "accent-orange-400",
      activeIcon: "text-orange-400",
    }
  }
  return {
    dot: "bg-sky-400 shadow-[0_0_8px_rgba(56,189,248,0.8)]",
    slider: "accent-sky-400",
    activeIcon: "text-sky-400",
  }
}

export function NavigationDock() {
  const {
    theme,
    isDark,
    volume,
    isMuted,
    notificationsEnabled,
    toggleColorMode,
    setVolume,
    toggleMute,
    setNotificationsEnabled,
  } = useTimerStore()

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
  const accent = getThemeAccentColor(theme)

  const showToast = (message: string) => {
    setToastMessage(message)
    if (toastTimeoutRef.current) {
      clearTimeout(toastTimeoutRef.current)
    }
    toastTimeoutRef.current = setTimeout(() => {
      setToastMessage(null)
    }, 3000)
  }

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
        className="fixed bottom-10 left-1/2 -translate-x-1/2 z-50"
      >
        {/* Subtle feedback pill for notifications */}
        <AnimatePresence>
          {toastMessage && !isVolumeOpen && (
            <motion.div
              initial={{ opacity: 0, y: 8, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 6, scale: 0.96 }}
              transition={{ duration: 0.18 }}
              role="status"
              aria-live="polite"
              className={cn(
                "pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-3 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-xs font-medium shadow-lg backdrop-blur-xl",
                isDark
                  ? "border-white/10 bg-zinc-950/80 text-white/90"
                  : "border-white/80 bg-white/85 text-slate-800"
              )}
            >
              {toastMessage}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Volume Popover anchored cleanly above the Dock */}
        <AnimatePresence>
          {isVolumeOpen && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 420, damping: 28 }}
              className={cn(
                "absolute bottom-full left-1/2 -translate-x-1/2 mb-3 w-64 rounded-2xl border p-3.5 shadow-2xl backdrop-blur-2xl",
                isDark
                  ? "border-white/10 bg-zinc-950/85 text-white"
                  : "border-white/80 bg-white/90 text-slate-900"
              )}
            >
              <div className="flex items-center justify-between mb-2.5">
                <button
                  type="button"
                  onClick={() => {
                    unlockAudioContext()
                    toggleMute()
                    if (isMuted) {
                      playClickSound()
                    }
                  }}
                  aria-label={isMuted ? "Unmute sound" : "Mute sound"}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-lg px-2 py-1 text-xs font-medium transition-colors",
                    isDark
                      ? "hover:bg-white/10 text-white/90"
                      : "hover:bg-slate-900/5 text-slate-800"
                  )}
                >
                  <VolumeIcon className="size-4" />
                  <span>{effectiveVolume === 0 ? "Muted" : "Sound"}</span>
                </button>
                <span
                  className={cn(
                    "text-xs font-semibold tabular-nums",
                    isDark ? "text-white/60" : "text-slate-500"
                  )}
                >
                  {volumePercent}%
                </span>
              </div>

              <input
                type="range"
                min={0}
                max={100}
                step={1}
                value={volumePercent}
                aria-label="Master volume"
                onChange={(e) => {
                  unlockAudioContext()
                  setVolume(Number(e.target.value) / 100)
                }}
                onPointerUp={() => {
                  if (useTimerStore.getState().volume > 0) {
                    playClickSound()
                  }
                }}
                className={cn(
                  "h-1.5 w-full cursor-pointer appearance-none rounded-full outline-none",
                  isDark ? "bg-white/15" : "bg-slate-200",
                  accent.slider
                )}
              />
            </motion.div>
          )}
        </AnimatePresence>

        <Dock
          direction="bottom"
          className={cn(
            "transition-all duration-1000 border-none px-6 py-2 h-[64px]",
            isDark
              ? "bg-white/[0.03] backdrop-blur-xl border border-white/[0.08]"
              : "bg-white/40 backdrop-blur-xl border border-white/60 shadow-lg"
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
                <Sun className="text-amber-400 size-6 drop-shadow-[0_0_8px_rgba(251,191,36,0.6)]" />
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

      <AnimatePresence>
        {isSettingsOpen && (
          <SettingsModal onClose={() => setIsSettingsOpen(false)} />
        )}
      </AnimatePresence>
    </>
  )
}
