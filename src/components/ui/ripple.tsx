import React, { type ComponentPropsWithoutRef, type CSSProperties } from "react"
import { cn } from "@/lib/utils"

interface RippleProps extends ComponentPropsWithoutRef<"div"> {
  mainCircleSize?: number
  mainCircleOpacity?: number
  numCircles?: number
  staticOnly?: boolean
}

export const Ripple = React.memo(function Ripple({
  mainCircleSize = 210,
  mainCircleOpacity = 0.24,
  numCircles = 6,
  staticOnly = false,
  className,
  ...props
}: RippleProps) {
  return (
    <div
      className={cn(
        "pointer-events-none absolute inset-0 mask-[linear-gradient(to_bottom,white,transparent)] select-none will-change-transform transform-gpu",
        className
      )}
      {...props}
    >
      {Array.from({ length: numCircles }, (_, i) => {
        const size = mainCircleSize + i * 75
        const opacity = Math.max(0.04, mainCircleOpacity - i * 0.04)

        return (
          <div
            key={i}
            className={cn(
              "absolute rounded-full border bg-current/20 will-change-transform",
              !staticOnly && "animate-[ripple_3.2s_ease-in-out_infinite]"
            )}
            style={
              {
                width: `${size}px`,
                height: `${size}px`,
                opacity,
                animationDelay: staticOnly ? undefined : `${i * 0.15}s`,
                borderStyle: "solid",
                borderWidth: "1px",
                borderColor: "currentColor",
                top: "50%",
                left: "50%",
                transform: "translate(-50%, -50%) scale(1)",
              } as CSSProperties
            }
          />
        )
      })}
    </div>
  )
})
Ripple.displayName = "Ripple"
