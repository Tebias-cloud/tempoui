import type { ThemeType } from "@/store/useTimerStore"

const THEME_CANVAS_COLORS: Record<"dark" | "light", Record<ThemeType, string>> = {
  dark: {
    zen: "#060d15",
    enderman: "#0a0612",
    galaxy: "#0f0806",
    matcha: "#070e0a",
    paper: "#111110",
  },
  light: {
    zen: "#e5edf1",
    enderman: "#ebe6f2",
    galaxy: "#eed8c7",
    matcha: "#e5ebe1",
    paper: "#e5e4e0",
  },
}

function syncThemeColorMeta(color: string): void {
  const metas = document.querySelectorAll<HTMLMetaElement>(
    'meta[name="theme-color"]'
  )

  if (metas.length > 0) {
    const primary = metas[0]
    primary.removeAttribute("media")
    if (primary.getAttribute("content") !== color) {
      primary.setAttribute("content", color)
    }
    for (let i = 1; i < metas.length; i++) {
      metas[i].remove()
    }
    return
  }

  const meta = document.createElement("meta")
  meta.name = "theme-color"
  meta.content = color
  document.head.appendChild(meta)
}

export function applyThemeToDocument(theme: ThemeType, isDark: boolean): void {
  if (typeof document === "undefined") return
  const root = document.documentElement
  const mode: "dark" | "light" = isDark ? "dark" : "light"
  if (root.dataset.mode !== mode) {
    root.dataset.mode = mode
  }
  if (root.dataset.theme !== theme) {
    root.dataset.theme = theme
  }
  root.style.colorScheme = mode

  const canvasColor = THEME_CANVAS_COLORS[mode][theme] ?? THEME_CANVAS_COLORS[mode].zen
  root.style.backgroundColor = canvasColor
  syncThemeColorMeta(canvasColor)
}

export function readCssToken(tokenName: string, fallback: string): string {
  if (typeof window === "undefined") return fallback
  const value = getComputedStyle(document.documentElement)
    .getPropertyValue(tokenName)
    .trim()
  return value || fallback
}
