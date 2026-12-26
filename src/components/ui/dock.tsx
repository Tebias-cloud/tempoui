"use client"

import React, { useCallback, useEffect, useRef } from "react"
import { cva, type VariantProps } from "class-variance-authority"
import {
  motion,
  MotionValue,
  useMotionValue,
  useSpring,
  useTransform,
  type HTMLMotionProps,
} from "framer-motion"
import { cn } from "@/lib/utils"

export interface DockProps extends VariantProps<typeof dockVariants> {
  className?: string
  iconSize?: number
  iconMagnification?: number
  disableMagnification?: boolean
  iconDistance?: number
  direction?: "top" | "middle" | "bottom"
  children: React.ReactNode
}

const DEFAULT_SIZE = 40
const DEFAULT_MAGNIFICATION = 52
const DEFAULT_DISTANCE = 140
const DEFAULT_DISABLEMAGNIFICATION = false

const dockVariants = cva(
  "mx-auto mt-8 flex h-[58px] w-max items-center justify-center gap-2 rounded-2xl border p-2"
)

const Dock = React.forwardRef<HTMLDivElement, DockProps>(
  (
    {
      className,
      children,
      iconSize = DEFAULT_SIZE,
      iconMagnification = DEFAULT_MAGNIFICATION,
      disableMagnification = DEFAULT_DISABLEMAGNIFICATION,
      iconDistance = DEFAULT_DISTANCE,
      direction = "middle",
      ...props
    },
    ref
  ) => {
    const mouseX = useMotionValue(Infinity)

    const renderChildren = () => {
      return React.Children.map(children, (child) => {
        if (React.isValidElement<DockIconProps>(child) && child.type === DockIcon) {
          return React.cloneElement(child, {
            ...child.props,
            mouseX,
            size: iconSize,
            magnification: iconMagnification,
            disableMagnification,
            distance: iconDistance,
          })
        }
        return child
      })
    }

    return (
      <motion.div
        ref={ref}
        onMouseMove={
          disableMagnification ? undefined : (e) => mouseX.set(e.clientX)
        }
        onMouseLeave={
          disableMagnification ? undefined : () => mouseX.set(Infinity)
        }
        {...props}
        className={cn(dockVariants({ className }), {
          "items-start": direction === "top",
          "items-center": direction === "middle",
          "items-end": direction === "bottom",
        })}
      >
        {renderChildren()}
      </motion.div>
    )
  }
)
Dock.displayName = "Dock"

export interface DockIconProps
  extends Omit<HTMLMotionProps<"div">, "children"> {
  size?: number
  magnification?: number
  disableMagnification?: boolean
  distance?: number
  mouseX?: MotionValue<number>
  className?: string
  children?: React.ReactNode
}

/**
 * Uses GPU-only `transform: scale()` and caches element center X on resize
 * so hovering the Dock never triggers layout thrashing (`width`/`height` reflow).
 */
const DockIcon = React.memo(function DockIcon({
  size = DEFAULT_SIZE,
  magnification = DEFAULT_MAGNIFICATION,
  disableMagnification,
  distance = DEFAULT_DISTANCE,
  mouseX,
  className,
  children,
  ...props
}: DockIconProps) {
  const ref = useRef<HTMLDivElement>(null)
  const centerXRef = useRef<number>(0)
  const defaultMouseX = useMotionValue(Infinity)

  const measureCenter = useCallback(() => {
    const el = ref.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    centerXRef.current = rect.left + rect.width * 0.5
  }, [])

  useEffect(() => {
    if (disableMagnification) return
    measureCenter()
    window.addEventListener("resize", measureCenter, { passive: true })
    return () => window.removeEventListener("resize", measureCenter)
  }, [disableMagnification, measureCenter])

  const distanceCalc = useTransform(mouseX ?? defaultMouseX, (val: number) => {
    if (disableMagnification || !Number.isFinite(val)) return Infinity
    return val - centerXRef.current
  })

  const maxScale = disableMagnification ? 1 : magnification / size
  const scaleTransform = useTransform(
    distanceCalc,
    [-distance, 0, distance],
    [1, maxScale, 1]
  )
  const scale = useSpring(scaleTransform, {
    mass: 0.1,
    stiffness: 220,
    damping: 18,
  })

  return (
    <motion.div
      ref={ref}
      onMouseEnter={disableMagnification ? undefined : measureCenter}
      style={{
        width: size,
        height: size,
        scale: disableMagnification ? 1 : scale,
      }}
      className={cn(
        "flex aspect-square cursor-pointer items-center justify-center rounded-full will-change-transform",
        className
      )}
      {...props}
    >
      <div>{children}</div>
    </motion.div>
  )
})
DockIcon.displayName = "DockIcon"

export { Dock, DockIcon, dockVariants }
