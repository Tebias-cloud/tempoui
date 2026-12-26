import { create } from "zustand"
import { persist, createJSONStorage } from "zustand/middleware"
import { applyThemeToDocument } from "@/lib/theme"
import {
  pauseTimerClock,
  resetTimerClock,
  startTimerClock,
} from "@/lib/timerClock"

export type ThemeType = "zen" | "enderman" | "galaxy" | "matcha" | "paper"
export type TimerMode = "focus" | "shortBreak" | "longBreak"

export interface TimerDurations {
  focus: number
  shortBreak: number
  longBreak: number
}

export type AmbientChannel = "brownNoise" | "rain" | "vinyl"

export interface AmbientMix {
  brownNoise: number
  rain: number
  vinyl: number
}

export const DEFAULT_AMBIENT_MIX: AmbientMix = {
  brownNoise: 0.35,
  rain: 0,
  vinyl: 0,
}

export const DEFAULT_DURATIONS: TimerDurations = {
  focus: 25,
  shortBreak: 5,
  longBreak: 15,
}

export const DURATION_LIMITS: Record<TimerMode, { min: number; max: number }> = {
  focus: { min: 1, max: 120 },
  shortBreak: { min: 1, max: 60 },
  longBreak: { min: 1, max: 90 },
}

export const MODE_LABELS: Record<TimerMode, string> = {
  focus: "Focus",
  shortBreak: "Short Break",
  longBreak: "Long Break",
}

function clampDuration(mode: TimerMode, minutes: number): number {
  const { min, max } = DURATION_LIMITS[mode]
  const parsed = Math.round(Number(minutes))
  if (!Number.isFinite(parsed)) return DEFAULT_DURATIONS[mode]
  return Math.min(max, Math.max(min, parsed))
}

function clampVolume(value: number): number {
  if (!Number.isFinite(value)) return 0.7
  return Math.min(1, Math.max(0, value))
}

export interface CycleCompletionResult {
  completedMode: TimerMode
  nextMode: TimerMode
  nextDurationMinutes: number
  autoStarted: boolean
}

interface TimerState {
  theme: ThemeType
  isDark: boolean
  mode: TimerMode
  durations: TimerDurations
  timeLeft: number
  isRunning: boolean
  completedFocusSessions: number
  volume: number
  isMuted: boolean
  ambientMix: AmbientMix
  notificationsEnabled: boolean
  autoStartNext: boolean
  /**
   * null = follow OS `prefers-reduced-motion: reduce`
   * true = force Performance Mode / Reduce Motion ON
   * false = force Performance Mode / Reduce Motion OFF
   */
  performanceMode: boolean | null
  setTheme: (theme: ThemeType) => void
  toggleColorMode: () => void
  toggleTimer: () => void
  setIsRunning: (isRunning: boolean) => void
  setTimeLeft: (time: number) => void
  setMode: (mode: TimerMode) => void
  resetTimer: () => void
  updateDurations: (partial: Partial<TimerDurations>) => void
  resetSettings: () => void
  setVolume: (volume: number) => void
  toggleMute: () => void
  setAmbientLevel: (channel: AmbientChannel, level: number) => void
  setNotificationsEnabled: (enabled: boolean) => void
  setAutoStartNext: (enabled: boolean) => void
  setPerformanceMode: (enabled: boolean | null) => void
  completeCycle: () => CycleCompletionResult
}

export const useTimerStore = create<TimerState>()(
  persist(
    (set, get) => ({
      theme: "zen",
      isDark: true,
      mode: "focus",
      durations: { ...DEFAULT_DURATIONS },
      timeLeft: DEFAULT_DURATIONS.focus * 60,
      isRunning: false,
      completedFocusSessions: 0,
      volume: 0.7,
      isMuted: false,
      ambientMix: { ...DEFAULT_AMBIENT_MIX },
      notificationsEnabled: false,
      autoStartNext: false,
      performanceMode: null,

      setTheme: (theme) =>
        set((state) => {
          applyThemeToDocument(theme, state.isDark)
          return { theme }
        }),
      toggleColorMode: () =>
        set((state) => {
          const nextIsDark = !state.isDark
          applyThemeToDocument(state.theme, nextIsDark)
          return { isDark: nextIsDark }
        }),

      toggleTimer: () =>
        set((state) => {
          if (state.isRunning) {
            pauseTimerClock()
            return { isRunning: false }
          }
          const nextTimeLeft =
            state.timeLeft <= 0 ? state.durations[state.mode] * 60 : state.timeLeft
          if (state.timeLeft <= 0) {
            resetTimerClock()
          }
          startTimerClock(nextTimeLeft)
          return {
            timeLeft: nextTimeLeft,
            isRunning: true,
          }
        }),

      setIsRunning: (isRunning) =>
        set((state) => {
          if (isRunning && !state.isRunning) {
            startTimerClock(state.timeLeft)
          } else if (!isRunning && state.isRunning) {
            pauseTimerClock()
          }
          return { isRunning }
        }),
      setTimeLeft: (time) => set({ timeLeft: Math.max(0, Math.floor(time)) }),

      setMode: (mode) =>
        set((state) => {
          resetTimerClock()
          return {
            mode,
            timeLeft: state.durations[mode] * 60,
            isRunning: false,
          }
        }),

      resetTimer: () =>
        set((state) => {
          resetTimerClock()
          return {
            timeLeft: state.durations[state.mode] * 60,
            isRunning: false,
          }
        }),

      updateDurations: (partial) =>
        set((state) => {
          const nextDurations: TimerDurations = {
            focus:
              partial.focus !== undefined
                ? clampDuration("focus", partial.focus)
                : state.durations.focus,
            shortBreak:
              partial.shortBreak !== undefined
                ? clampDuration("shortBreak", partial.shortBreak)
                : state.durations.shortBreak,
            longBreak:
              partial.longBreak !== undefined
                ? clampDuration("longBreak", partial.longBreak)
                : state.durations.longBreak,
          }

          const nextMaxSeconds = nextDurations[state.mode] * 60
          const activeModeChanged =
            nextDurations[state.mode] !== state.durations[state.mode]

          let nextTimeLeft = state.timeLeft
          if (activeModeChanged) {
            if (!state.isRunning) {
              resetTimerClock()
              nextTimeLeft = nextMaxSeconds
            } else if (state.timeLeft > nextMaxSeconds) {
              resetTimerClock()
              startTimerClock(nextMaxSeconds)
              nextTimeLeft = nextMaxSeconds
            }
          }

          return {
            durations: nextDurations,
            timeLeft: nextTimeLeft,
          }
        }),

      resetSettings: () =>
        set((state) => {
          const nextDurationSeconds = DEFAULT_DURATIONS[state.mode] * 60
          const nextTimeLeft = state.isRunning
            ? Math.min(state.timeLeft, nextDurationSeconds)
            : nextDurationSeconds
          if (!state.isRunning || nextTimeLeft !== state.timeLeft) {
            resetTimerClock()
            if (state.isRunning) {
              startTimerClock(nextTimeLeft)
            }
          }
          return {
            durations: { ...DEFAULT_DURATIONS },
            autoStartNext: false,
            performanceMode: null,
            timeLeft: nextTimeLeft,
          }
        }),

      setVolume: (volume) =>
        set(() => {
          const clamped = clampVolume(volume)
          return {
            volume: clamped,
            isMuted: clamped === 0,
          }
        }),

      toggleMute: () =>
        set((state) => {
          if (state.isMuted) {
            return {
              isMuted: false,
              volume: state.volume === 0 ? 0.5 : state.volume,
            }
          }
          return { isMuted: true }
        }),

      setAmbientLevel: (channel, level) =>
        set((state) => ({
          ambientMix: {
            ...state.ambientMix,
            [channel]: clampVolume(level),
          },
        })),

      setNotificationsEnabled: (enabled) => set({ notificationsEnabled: enabled }),
      setAutoStartNext: (enabled) => set({ autoStartNext: enabled }),
      setPerformanceMode: (enabled) => set({ performanceMode: enabled }),

      completeCycle: () => {
        const state = get()
        const completedMode = state.mode
        let nextCompletedFocus = state.completedFocusSessions
        let nextMode: TimerMode

        if (completedMode === "focus") {
          nextCompletedFocus += 1
          nextMode = nextCompletedFocus % 4 === 0 ? "longBreak" : "shortBreak"
        } else {
          nextMode = "focus"
        }

        const nextDurationMinutes = state.durations[nextMode]
        const nextSeconds = nextDurationMinutes * 60
        const autoStarted = state.autoStartNext

        resetTimerClock()
        if (autoStarted) {
          startTimerClock(nextSeconds)
        }

        set({
          mode: nextMode,
          timeLeft: nextSeconds,
          isRunning: autoStarted,
          completedFocusSessions: nextCompletedFocus,
        })

        return {
          completedMode,
          nextMode,
          nextDurationMinutes,
          autoStarted,
        }
      },
    }),
    {
      name: "tempo-storage",
      version: 3,
      storage: createJSONStorage(() => localStorage),
      onRehydrateStorage: () => (state) => {
        if (state) {
          applyThemeToDocument(state.theme, state.isDark)
        }
      },
      migrate: (persistedState: unknown) => {
        if (!persistedState || typeof persistedState !== "object") {
          return persistedState as TimerState
        }
        const state = persistedState as Partial<TimerState>
        const durations: TimerDurations = {
          focus: clampDuration("focus", state.durations?.focus ?? DEFAULT_DURATIONS.focus),
          shortBreak: clampDuration(
            "shortBreak",
            state.durations?.shortBreak ?? DEFAULT_DURATIONS.shortBreak
          ),
          longBreak: clampDuration(
            "longBreak",
            state.durations?.longBreak ?? DEFAULT_DURATIONS.longBreak
          ),
        }

        let mode: TimerMode = state.mode ?? "focus"
        if (!state.mode && typeof state.timeLeft === "number") {
          if (state.timeLeft === durations.shortBreak * 60) mode = "shortBreak"
          else if (state.timeLeft === durations.longBreak * 60) mode = "longBreak"
          else mode = "focus"
        }

        const performanceMode =
          typeof state.performanceMode === "boolean" ? state.performanceMode : null

        const ambientMix: AmbientMix = {
          brownNoise: clampVolume(
            state.ambientMix?.brownNoise ?? DEFAULT_AMBIENT_MIX.brownNoise
          ),
          rain: clampVolume(state.ambientMix?.rain ?? DEFAULT_AMBIENT_MIX.rain),
          vinyl: clampVolume(state.ambientMix?.vinyl ?? DEFAULT_AMBIENT_MIX.vinyl),
        }

        return {
          ...state,
          mode,
          durations,
          volume: clampVolume(state.volume ?? 0.7),
          isMuted: Boolean(state.isMuted ?? false),
          ambientMix,
          notificationsEnabled: Boolean(state.notificationsEnabled ?? false),
          autoStartNext: Boolean(state.autoStartNext ?? false),
          performanceMode,
        } as TimerState
      },
      partialize: (state) => ({
        theme: state.theme,
        isDark: state.isDark,
        mode: state.mode,
        durations: state.durations,
        timeLeft: state.timeLeft,
        volume: state.volume,
        isMuted: state.isMuted,
        ambientMix: state.ambientMix,
        notificationsEnabled: state.notificationsEnabled,
        autoStartNext: state.autoStartNext,
        performanceMode: state.performanceMode,
      }),
    }
  )
)
