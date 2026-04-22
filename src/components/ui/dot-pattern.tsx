"use client"

import React, { useEffect, useId, useRef, useState } from "react"
import { motion } from "motion/react"
import { cn } from "@/lib/utils"

// 1. Tipamos las propiedades del componente (Adiós "any")
interface DotPatternProps extends React.SVGProps<SVGSVGElement> {
  width?: number
  height?: number
  x?: number
  y?: number
  cx?: number
  cy?: number
  cr?: number
  className?: string
  glow?: boolean
}

// 2. Tipamos los datos internos de cada punto
interface DotData {
  x: number
  y: number
  delay: number
  duration: number
}

export function DotPattern({
  width = 24, height = 24, x = 0, y = 0, cx = 1, cy = 1, cr = 1, className, glow = false, ...props
}: DotPatternProps) {
  const id = useId()
  const [dots, setDots] = useState<DotData[]>([]) // Usamos la interfaz aquí
  const containerRef = useRef<SVGSVGElement>(null)

  useEffect(() => {
    const updateDots = () => {
      if (!containerRef.current) return
      const { width: w, height: h } = containerRef.current.getBoundingClientRect()
      const cols = Math.ceil(w / width)
      const rows = Math.ceil(h / height)
      
      const generated: DotData[] = Array.from({ length: cols * rows }, (_, i) => ({
        x: (i % cols) * width + cx + x,
        y: Math.floor(i / cols) * height + cy + y,
        delay: Math.random() * 5,
        duration: Math.random() * 3 + 2,
      }))
      setDots(generated)
    }
    
    updateDots()
    window.addEventListener("resize", updateDots)
    return () => window.removeEventListener("resize", updateDots)
  }, [width, height, x, y, cx, cy])

  return (
    <svg ref={containerRef} className={cn("pointer-events-none absolute inset-0 h-full w-full", className)} {...props}>
      <defs>
        <radialGradient id={`${id}-gradient`}>
          <stop offset="0%" stopColor="currentColor" stopOpacity="1" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
        </radialGradient>
      </defs>
      {dots.map((dot, i) => (
        <motion.circle
          key={i} cx={dot.x} cy={dot.y} r={cr}
          fill={glow ? `url(#${id}-gradient)` : "currentColor"}
          initial={{ opacity: 0 }}
          animate={glow ? { opacity: [0.1, 0.8, 0.1], scale: [1, 1.2, 1] } : { opacity: 0.3 }}
          transition={{ duration: dot.duration, repeat: Infinity, delay: dot.delay }}
        />
      ))}
    </svg>
  )
}