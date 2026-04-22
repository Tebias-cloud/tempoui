"use client"

import React, { useEffect, useState } from "react"
import { cn } from "@/lib/utils"

// 1. Tipados estrictos para que TypeScript esté feliz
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

export const Meteors = ({ number = 20, className }: MeteorsProps) => {
  const [styles, setStyles] = useState<MeteorStyle[]>([])

  useEffect(() => {
    // 2. Bandera de seguridad para evitar fugas de memoria
    let isMounted = true

    // 3. Empujamos el cálculo fuera del ciclo principal de renderizado (0ms)
    // Esto erradica el error "calling state synchronously"
    const timeoutId = setTimeout(() => {
      if (isMounted) {
        const generatedStyles: MeteorStyle[] = Array.from({ length: number }).map(() => ({
          top: 0,
          left: Math.floor(Math.random() * 100) + "%",
          animationDelay: Math.random() * 1.5 + "s",
          animationDuration: Math.floor(Math.random() * 8 + 2) + "s",
          position: "absolute",
        }))
        setStyles(generatedStyles)
      }
    }, 0)

    // 4. Limpieza perfecta del efecto
    return () => {
      isMounted = false
      clearTimeout(timeoutId)
    }
  }, [number])

  // Si no hay estilos, no renderizamos nada (Evita errores de hidratación)
  if (styles.length === 0) return null

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
      {styles.map((style, idx) => (
        <span
          key={`meteor-${idx}`}
          style={style}
          className={cn(
            // Estética PRO: Tamaño 1.5, blanco brillante y sombra intensa
            "animate-meteor absolute top-1/2 left-1/2 size-1.5 rotate-[215deg] rounded-full bg-slate-200 shadow-[0_0_15px_3px_#ffffff] transform-gpu will-change-transform",
            className
          )}
        >
          {/* Estela larga y difuminada */}
          <div className="pointer-events-none absolute top-1/2 -z-10 h-px w-[100px] -translate-y-1/2 bg-gradient-to-r from-slate-200 to-transparent" />
        </span>
      ))}
    </div>
  )
}