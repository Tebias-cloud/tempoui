"use client"

import React from "react"
import {
  Droplets,
  Sparkles,
  Flame,
  Leaf,
  BookOpen,
  type LucideIcon,
} from "lucide-react"
import { useTimerStore, type ThemeType } from "@/store/useTimerStore"
import { playStepSound } from "@/lib/audio"
import { cn } from "@/lib/utils"

interface ThemeOption {
  id: ThemeType
  name: string
  icon: LucideIcon
  swatchLight: string
  swatchDark: string
}

const themes: ThemeOption[] = [
  {
    id: "zen",
    name: "Zen Ocean",
    icon: Droplets,
    swatchLight: "#186b91",
    swatchDark: "#56c4f2",
  },
  {
    id: "enderman",
    name: "Ender",
    icon: Sparkles,
    swatchLight: "#7339be",
    swatchDark: "#d694ff",
  },
  {
    id: "galaxy",
    name: "Ember",
    icon: Flame,
    swatchLight: "#bf481b",
    swatchDark: "#f69256",
  },
  {
    id: "matcha",
    name: "Matcha",
    icon: Leaf,
    swatchLight: "#386949",
    swatchDark: "#7ec492",
  },
  {
    id: "paper",
    name: "Paper",
    icon: BookOpen,
    swatchLight: "#57544d",
    swatchDark: "#d4cec3",
  },
]

interface ThemeSelectorProps {
  onClose: (restoreFocus: boolean) => void
}

/**
 * Pure theme list panel rendered inside NavigationDock's unified DockPopover.
 */
export const ThemeSelector = React.memo(function ThemeSelector({
  onClose,
}: ThemeSelectorProps) {
  const theme = useTimerStore((state) => state.theme)
  const isDark = useTimerStore((state) => state.isDark)
  const setTheme = useTimerStore((state) => state.setTheme)

  return (
    <div className="flex flex-col gap-1">
      {themes.map((t) => {
        const Icon = t.icon
        const isActive = theme === t.id
        const swatch = isDark ? t.swatchDark : t.swatchLight
        return (
          <button
            key={t.id}
            type="button"
            role="menuitemradio"
            aria-checked={isActive}
            data-autofocus={isActive ? "true" : undefined}
            onClick={(e) => {
              if (!isActive) {
                playStepSound()
                setTheme(t.id)
              }
              onClose(e.detail === 0)
            }}
            className={cn(
              "flex items-center justify-between w-full min-h-[44px] sm:min-h-[38px] px-3 py-2.5 rounded-xl border text-xs transition-[transform,color,background-color,border-color] duration-150 ease-out active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-ring",
              isActive
                ? "border-border-subtle bg-surface-active text-text-primary font-semibold shadow-control"
                : "border-transparent text-text-secondary font-medium hover:translate-x-0.5 hover:bg-surface-hover hover:text-text-primary"
            )}
          >
            <span className="inline-flex items-center gap-2.5">
              <Icon
                size={14}
                className={isActive ? "text-accent" : "text-text-muted"}
              />
              {t.name}
            </span>
            <span
              aria-hidden="true"
              className="size-2.5 rounded-full border border-border-subtle shrink-0"
              style={{ backgroundColor: swatch }}
            />
          </button>
        )
      })}
    </div>
  )
})
ThemeSelector.displayName = "ThemeSelector"
