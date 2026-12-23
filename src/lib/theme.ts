import type { ThemeType } from "@/store/useTimerStore"

export interface ThemeAccent {
  dot: string
  slider: string
  activeIcon: string
  toggleBg: string
  buttonBg: string
  ring: string
  icon: string
}

export function getThemeAccent(theme: ThemeType): ThemeAccent {
  if (theme === "enderman") {
    return {
      dot: "bg-fuchsia-400",
      slider: "accent-fuchsia-400",
      activeIcon: "text-fuchsia-400",
      toggleBg: "bg-fuchsia-500",
      buttonBg: "bg-fuchsia-500 hover:bg-fuchsia-400 text-white",
      ring: "focus:ring-fuchsia-400/50",
      icon: "text-fuchsia-400",
    }
  }
  if (theme === "galaxy") {
    return {
      dot: "bg-orange-400",
      slider: "accent-orange-400",
      activeIcon: "text-orange-400",
      toggleBg: "bg-orange-500",
      buttonBg: "bg-orange-500 hover:bg-orange-400 text-white",
      ring: "focus:ring-orange-400/50",
      icon: "text-orange-400",
    }
  }
  return {
    dot: "bg-sky-400",
    slider: "accent-sky-400",
    activeIcon: "text-sky-400",
    toggleBg: "bg-sky-500",
    buttonBg: "bg-sky-500 hover:bg-sky-400 text-white",
    ring: "focus:ring-sky-400/50",
    icon: "text-sky-400",
  }
}

export function getTimerRingColors(theme: ThemeType, isDark: boolean) {
  if (theme === "zen") {
    return {
      primary: "#0ea5e9",
      secondary: isDark ? "rgba(14,165,233,0.25)" : "rgba(14,165,233,0.15)",
    }
  }
  if (theme === "enderman") {
    return {
      primary: "#d946ef",
      secondary: isDark ? "rgba(217,70,239,0.25)" : "rgba(217,70,239,0.15)",
    }
  }
  if (theme === "galaxy") {
    return {
      primary: "#f97316",
      secondary: isDark ? "rgba(249,115,22,0.25)" : "rgba(249,115,22,0.15)",
    }
  }
  return { primary: "#ffffff", secondary: "rgba(255,255,255,0.20)" }
}

export function getPageBackgroundClass(theme: ThemeType, isDark: boolean): string {
  if (theme === "zen") return isDark ? "bg-[#030712]" : "bg-[#f8fafc]"
  if (theme === "enderman") return isDark ? "bg-[#0a0014]" : "bg-[#faf5ff]"
  return isDark ? "bg-black" : "bg-white"
}
