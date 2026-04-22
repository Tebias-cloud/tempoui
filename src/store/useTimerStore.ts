import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'

export type ThemeType = 'zen' | 'enderman' | 'galaxy'

interface TimerState {
  theme: ThemeType
  isDark: boolean
  timeLeft: number
  isRunning: boolean
  setTheme: (theme: ThemeType) => void
  toggleColorMode: () => void
  toggleTimer: () => void
  setTimeLeft: (time: number) => void
  setMode: (minutes: number) => void
}

export const useTimerStore = create<TimerState>()(
  persist(
    (set) => ({
      theme: 'zen',
      isDark: true, // Default to dark mode for premium feel
      timeLeft: 25 * 60,
      isRunning: false,
      setTheme: (theme) => set({ theme }),
      toggleColorMode: () => set((state) => ({ isDark: !state.isDark })),
      toggleTimer: () => set((state) => ({ isRunning: !state.isRunning })),
      setTimeLeft: (time) => set({ timeLeft: time }),
      setMode: (minutes) => set({ 
        timeLeft: minutes * 60, 
        isRunning: false 
      }),
    }),
    {
      name: 'tempo-storage',
      storage: createJSONStorage(() => localStorage),
      // Only persist theme and mode, not the timer running state
      partialize: (state) => ({ 
        theme: state.theme, 
        isDark: state.isDark,
        timeLeft: state.timeLeft 
      }),
    }
  )
)