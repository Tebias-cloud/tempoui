import { create } from "zustand"
import { persist, createJSONStorage } from "zustand/middleware"

export type ThemeType = "zen" | "enderman" | "galaxy"
export type TimerMode = "focus" | "shortBreak" | "longBreak"

export interface TimerDurations {
  focus: number
  shortBreak: number
  longBreak: number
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
      notificationsEnabled: false,
      autoStartNext: false,
      performanceMode: null,

      setTheme: (theme) => set({ theme }),
      toggleColorMode: () => set((state) => ({ isDark: !state.isDark })),

      toggleTimer: () =>
        set((state) => {
          if (!state.isRunning && state.timeLeft <= 0) {
            return {
              timeLeft: state.durations[state.mode] * 60,
              isRunning: true,
            }
          }
          return { isRunning: !state.isRunning }
        }),

      setIsRunning: (isRunning) => set({ isRunning }),
      setTimeLeft: (time) => set({ timeLeft: Math.max(0, Math.floor(time)) }),

      setMode: (mode) =>
        set((state) => ({
          mode,
          timeLeft: state.durations[mode] * 60,
          isRunning: false,
        })),

      resetTimer: () =>
        set((state) => ({
          timeLeft: state.durations[state.mode] * 60,
          isRunning: false,
        })),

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
              nextTimeLeft = nextMaxSeconds
            } else if (state.timeLeft > nextMaxSeconds) {
              nextTimeLeft = nextMaxSeconds
            }
          }

          return {
            durations: nextDurations,
            timeLeft: nextTimeLeft,
          }
        }),

      resetSettings: () =>
        set((state) => ({
          durations: { ...DEFAULT_DURATIONS },
          autoStartNext: false,
          performanceMode: null,
          timeLeft: state.isRunning
            ? Math.min(state.timeLeft, DEFAULT_DURATIONS[state.mode] * 60)
            : DEFAULT_DURATIONS[state.mode] * 60,
        })),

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
        const autoStarted = state.autoStartNext

        set({
          mode: nextMode,
          timeLeft: nextDurationMinutes * 60,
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
      version: 2,
      storage: createJSONStorage(() => localStorage),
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

        return {
          ...state,
          mode,
          durations,
          volume: clampVolume(state.volume ?? 0.7),
          isMuted: Boolean(state.isMuted ?? false),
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
        notificationsEnabled: state.notificationsEnabled,
        autoStartNext: state.autoStartNext,
        performanceMode: state.performanceMode,
      }),
    }
  )
)
