import type { ThemeType } from "@/store/useTimerStore"

export function applyThemeToDocument(theme: ThemeType, isDark: boolean): void {
  if (typeof document === "undefined") return
  const root = document.documentElement
  const mode = isDark ? "dark" : "light"
  if (root.dataset.mode !== mode) {
    root.dataset.mode = mode
  }
  if (root.dataset.theme !== theme) {
    root.dataset.theme = theme
  }
  root.style.colorScheme = mode
}

export function readCssToken(tokenName: string, fallback: string): string {
  if (typeof window === "undefined") return fallback
  const value = getComputedStyle(document.documentElement)
    .getPropertyValue(tokenName)
    .trim()
  return value || fallback
}
