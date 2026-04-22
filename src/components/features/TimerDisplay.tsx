"use client"

import { useEffect } from "react"
import { motion } from "framer-motion"
import { Play, Pause, RotateCcw } from "lucide-react"
import { useTimerStore } from "@/store/useTimerStore"
import { AnimatedCircularProgressBar } from "@/components/ui/animated-circular-progress-bar"
import useSound from "use-sound"
import { cn } from "@/lib/utils"

export function TimerDisplay() {
  const { timeLeft, isRunning, theme, isDark, toggleTimer, setTimeLeft, setMode } = useTimerStore()

  const [playClick] = useSound("/sounds/click.mp3", { volume: 0.3 })
  const [playAlarm] = useSound("/sounds/alarm.mp3", { volume: 0.6 })

  useEffect(() => {
    if (!isRunning) return
    const intervalId = setInterval(() => {
      useTimerStore.setState((state) => {
        if (state.timeLeft <= 1) {
          clearInterval(intervalId)
          playAlarm()
          return { timeLeft: 0, isRunning: false }
        }
        return { timeLeft: state.timeLeft - 1 }
      })
    }, 1000)
    return () => clearInterval(intervalId)
  }, [isRunning, playAlarm])

  const minutes = Math.floor(timeLeft / 60).toString().padStart(2, "0")
  const seconds = (timeLeft % 60).toString().padStart(2, "0")

  const getThemeColors = () => {
    if (theme === "zen") return { primary: "#0ea5e9", secondary: isDark ? "rgba(14,165,233,0.25)" : "rgba(14,165,233,0.15)" } 
    if (theme === "enderman") return { primary: "#d946ef", secondary: isDark ? "rgba(217,70,239,0.25)" : "rgba(217,70,239,0.15)" } 
    if (theme === "galaxy") return { primary: "#f97316", secondary: isDark ? "rgba(249,115,22,0.25)" : "rgba(249,115,22,0.15)" } 
    return { primary: "#ffffff", secondary: "rgba(255,255,255,0.20)" }
  }
  const { primary, secondary } = getThemeColors()

  return (
    <div className="relative flex flex-col items-center justify-center">
      
      {/* Selector de Modo: Idéntico al Dock, súper transparente */}
      <div className={cn(
        "absolute -top-20 md:-top-24 flex p-1 z-30 rounded-full transition-all duration-1000",
        "w-[290px] md:w-[320px]", // Ancho fijo para que no parpadee ni salte al hacer clic
        isDark 
          ? "bg-white/[0.03] backdrop-blur-md border border-white/[0.08] shadow-none" 
          : "bg-white/40 backdrop-blur-md border border-white/60 shadow-sm"
      )}>
        {[{ label: "Focus", time: 25 }, { label: "Short Break", time: 5 }, { label: "Long Break", time: 15 }].map((m) => {
          const isActive = timeLeft === m.time * 60;
          return (
            <button
              key={m.label}
              onClick={(e) => { 
                e.stopPropagation(); playClick(); setMode(m.time); 
              }}
              className={cn(
                "relative flex-1 flex items-center justify-center py-1.5 text-xs font-medium transition-colors duration-500 rounded-full",
                isActive 
                  ? (isDark ? 'text-white font-bold drop-shadow-[0_0_8px_rgba(255,255,255,0.5)]' : 'text-slate-900 font-bold') 
                  : (isDark ? 'text-slate-300 hover:text-white' : 'text-slate-600 hover:text-slate-900')
              )}
            >
              {isActive && (
                <motion.div
                  layoutId="active-tab-pill"
                  className={cn(
                    "absolute inset-0 rounded-full shadow-sm",
                    isDark ? "bg-white/10 border border-white/10" : "bg-white/60"
                  )}
                  transition={{ type: "spring", stiffness: 300, damping: 25 }}
                />
              )}
              <span className="relative z-10">{m.label}</span>
            </button>
          )
        })}
      </div>

      {/* Temporizador Central */}
      <motion.div
        className="relative flex cursor-pointer items-center justify-center group"
        onClick={() => { playClick(); toggleTimer(); }}
        whileHover={{ scale: 1.01 }} 
        whileTap={{ scale: 0.98 }}
        transition={{ type: "spring", stiffness: 200, damping: 25, mass: 0.5 }}
      >
        <div className="w-80 h-80 md:w-[450px] md:h-[450px] flex items-center justify-center relative transition-transform duration-700">
          <AnimatedCircularProgressBar
            max={timeLeft > 1500 ? timeLeft : 1500}
            min={0}
            value={timeLeft}
            gaugePrimaryColor={primary}
            gaugeSecondaryColor={secondary}
            className="w-full h-full opacity-90 transition-opacity duration-500" 
          />
        </div>

        {/* NÚMEROS Y CONTROLES */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          
          <div className={cn(
            "flex items-center justify-center select-none transition-colors duration-1000",
            "tabular-nums font-semibold tracking-tighter text-[7.5rem] md:text-[8.5rem]", 
            isDark 
              ? "text-white/95 drop-shadow-[0_0_25px_rgba(255,255,255,0.15)]" 
              : "text-slate-800/90 drop-shadow-[0_4px_20px_rgba(0,0,0,0.08)]" 
          )}>
            <span>{minutes}</span>
            <span className="mx-1 md:mx-2 relative -top-2">:</span>
            <span>{seconds}</span>
          </div>

          <div className="absolute bottom-12 md:bottom-20 flex items-center justify-center gap-14 transition-all duration-500 ease-out pointer-events-auto">
              
              <button 
                onClick={(e) => { e.stopPropagation(); playClick(); setTimeLeft(25 * 60); }} 
                className={cn(
                  "p-2 transition-all duration-300 hover:-rotate-180 hover:scale-110 active:scale-90",
                  isDark ? "text-white/70 hover:text-white" : "text-slate-500 hover:text-slate-800"
                )}
              >
                <RotateCcw className="size-7 md:size-8" strokeWidth={1.5} />
              </button>

              <button 
                onClick={(e) => { e.stopPropagation(); playClick(); toggleTimer(); }} 
                className={cn(
                  "p-2 transition-all duration-300 hover:scale-110 active:scale-90",
                  isDark ? "text-white/70 hover:text-white" : "text-slate-500 hover:text-slate-800"
                )}
              >
                {isRunning ? <Pause className="size-8 md:size-9" strokeWidth={1.5} /> : <Play className="size-8 md:size-9 ml-1" strokeWidth={1.5} />}
              </button>
              
          </div>
        </div>
      </motion.div>
    </div>
  )
}