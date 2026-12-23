import React from "react"
import { cn } from "@/lib/utils"

interface AnimatedCircularProgressBarProps {
  max?: number
  min?: number
  value: number
  gaugePrimaryColor: string
  gaugeSecondaryColor: string
  disableTransition?: boolean
  className?: string
}

const CIRCUMFERENCE = 2 * Math.PI * 45
const PERCENT_PX = CIRCUMFERENCE / 100

export const AnimatedCircularProgressBar = React.memo(
  function AnimatedCircularProgressBar({
    max = 100,
    min = 0,
    value = 0,
    gaugePrimaryColor,
    gaugeSecondaryColor,
    disableTransition = false,
    className,
  }: AnimatedCircularProgressBarProps) {
    const safeRange = Math.max(1, max - min)
    const currentPercent = Math.min(
      100,
      Math.max(0, Math.round(((value - min) / safeRange) * 100))
    )

    const primaryDash = `${currentPercent * PERCENT_PX} ${CIRCUMFERENCE}`
    const secondaryDash = `${Math.max(0, 90 - currentPercent) * PERCENT_PX} ${CIRCUMFERENCE}`
    const strokeTransition = disableTransition
      ? "none"
      : "stroke-dasharray 0.35s ease"

    return (
      <div
        className={cn(
          "relative size-40 text-2xl font-semibold will-change-transform transform-gpu",
          className
        )}
      >
        <svg
          fill="none"
          className="size-full"
          strokeWidth="2"
          viewBox="0 0 100 100"
        >
          {currentPercent <= 90 && currentPercent >= 0 && (
            <circle
              cx="50"
              cy="50"
              r="45"
              strokeWidth="10"
              strokeDashoffset="0"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{
                stroke: gaugeSecondaryColor,
                strokeDasharray: secondaryDash,
                transform: "rotate(252deg) scaleY(-1)",
                transformOrigin: "50px 50px",
                transition: strokeTransition,
              }}
            />
          )}
          <circle
            cx="50"
            cy="50"
            r="45"
            strokeWidth="10"
            strokeDashoffset="0"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{
              stroke: gaugePrimaryColor,
              strokeDasharray: primaryDash,
              transform: "rotate(-90deg)",
              transformOrigin: "50px 50px",
              transition: strokeTransition,
            }}
          />
        </svg>
      </div>
    )
  }
)
AnimatedCircularProgressBar.displayName = "AnimatedCircularProgressBar"
