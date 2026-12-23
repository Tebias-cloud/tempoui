"use client"

import React, { useEffect, useState } from "react"
import { cn } from "@/lib/utils"

interface MeteorsProps {
  number?: number
  className?: string
}

interface MeteorStyle extends React.CSSProperties {
  top: number
  left: string
  animationDelay: string
  animationDuration: string
  position: "absolute"
}

export const Meteors = React.memo(function Meteors({
  number = 6,
  className,
}: MeteorsProps) {
  const [styles, setStyles] = useState<MeteorStyle[]>([])

  useEffect(() => {
    let isMounted = true

    const timeoutId = setTimeout(() => {
      if (isMounted) {
        const generatedStyles: MeteorStyle[] = Array.from({
          length: number,
        }).map(() => ({
          top: 0,
          left: Math.floor(Math.random() * 100) + "%",
          animationDelay: (Math.random() * 1.5).toFixed(2) + "s",
          animationDuration: Math.floor(Math.random() * 6 + 3) + "s",
          position: "absolute",
        }))
        setStyles(generatedStyles)
      }
    }, 0)

    return () => {
      isMounted = false
      clearTimeout(timeoutId)
    }
  }, [number])

  if (styles.length === 0) return null

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0 contain-strict">
      {styles.map((style, idx) => (
        <span
          key={`meteor-${idx}`}
          style={style}
          className={cn(
            "animate-meteor absolute top-1/2 left-1/2 size-1.5 rotate-[215deg] rounded-full bg-slate-200 transform-gpu will-change-transform",
            className
          )}
        >
          <div className="pointer-events-none absolute top-1/2 -z-10 h-px w-[90px] -translate-y-1/2 bg-gradient-to-r from-slate-200 to-transparent" />
        </span>
      ))}
    </div>
  )
})
Meteors.displayName = "Meteors"
