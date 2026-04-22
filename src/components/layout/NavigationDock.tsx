"use client"

import { useTimerStore } from "@/store/useTimerStore"
import { Dock, DockIcon } from "@/components/ui/dock"
import { ThemeSelector } from "@/components/features/ThemeSelector"
import { Sun, Moon, Volume2, Bell, Settings } from "lucide-react"
import { cn } from "@/lib/utils"
import { motion } from "framer-motion"

export function NavigationDock() {
  const { isDark, toggleColorMode } = useTimerStore()

  return (
    <div className="fixed bottom-10 left-1/2 -translate-x-1/2 z-50">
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
          <button onClick={toggleColorMode} className="p-2">
            {isDark ? (
              <Sun className="text-amber-400 size-6 drop-shadow-[0_0_8px_rgba(251,191,36,0.6)]" />
            ) : (
              <Moon className="text-slate-800 size-6" />
            )}
          </button>
        </DockIcon>

        <div className={cn("w-[1px] h-8 mx-2 self-center transition-colors", isDark ? "bg-white/10" : "bg-black/10")} />

        <DockIcon className="transition-transform active:scale-90">
          <button className={cn("transition-colors", isDark ? "text-slate-200 hover:text-white" : "text-slate-600 hover:text-slate-900")}>
            <Volume2 size={22}/>
          </button>
        </DockIcon>

        <DockIcon className="transition-transform active:scale-90">
          <button className={cn("transition-colors", isDark ? "text-slate-200 hover:text-white" : "text-slate-600 hover:text-slate-900")}>
            <Bell size={22}/>
          </button>
        </DockIcon>

        <DockIcon className="transition-transform active:scale-90">
          <button className={cn("transition-colors", isDark ? "text-slate-200 hover:text-white" : "text-slate-600 hover:text-slate-900")}>
            <Settings size={22}/>
          </button>
        </DockIcon>

        <div className={cn("w-[1px] h-8 mx-2 self-center transition-colors", isDark ? "bg-white/10" : "bg-black/10")} />

        <DockIcon className="transition-transform active:scale-90 !w-auto">
          <div className={cn(
            "flex items-center justify-center transition-colors text-sm font-medium px-2",
            isDark 
              ? "text-slate-200 hover:text-white" 
              : "text-slate-600 hover:text-slate-900"
          )}>
            <ThemeSelector />
          </div>
        </DockIcon>
      </Dock>
    </div>
  )
}
