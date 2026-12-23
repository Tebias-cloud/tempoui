"use client"

import React, { useEffect, useRef, useSyncExternalStore } from "react"
import { motion, useSpring } from "framer-motion"

interface Position {
  x: number
  y: number
}

export interface SmoothCursorProps {
  cursor?: React.ReactNode
  springConfig?: {
    damping: number
    stiffness: number
    mass: number
    restDelta: number
  }
}

const FINE_POINTER_QUERY = "(pointer: fine)"

function subscribePointer(cb: () => void) {
  if (typeof window === "undefined" || !window.matchMedia) return () => {}
  const mq = window.matchMedia(FINE_POINTER_QUERY)
  mq.addEventListener("change", cb)
  return () => mq.removeEventListener("change", cb)
}

function getFinePointerSnapshot() {
  if (typeof window === "undefined" || !window.matchMedia) return false
  return window.matchMedia(FINE_POINTER_QUERY).matches
}

const DefaultCursorSVG: React.FC = React.memo(function DefaultCursorSVG() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={26}
      height={28}
      viewBox="0 0 50 54"
      fill="none"
    >
      <path
        d="M42.6817 41.1495L27.5103 6.79925C26.7269 5.02557 24.2082 5.02558 23.3927 6.79925L7.59814 41.1495C6.75833 42.9759 8.52712 44.8902 10.4125 44.1954L24.3757 39.0496C24.8829 38.8627 25.4385 38.8627 25.9422 39.0496L39.8121 44.1954C41.6849 44.8902 43.4884 42.9759 42.6817 41.1495Z"
        fill="currentColor"
      />
      <path
        d="M43.7146 40.6933L28.5431 6.34306C27.3556 3.65428 23.5772 3.69516 22.3668 6.32755L6.57226 40.6778C5.3134 43.4156 7.97238 46.298 10.803 45.2549L24.7662 40.109C25.0221 40.0147 25.2999 40.0156 25.5494 40.1082L39.4193 45.254C42.2261 46.2953 44.9254 43.4347 43.7146 40.6933Z"
        stroke="currentColor"
        strokeWidth={2.25825}
      />
    </svg>
  )
})

const DEFAULT_SPRING = {
  damping: 45,
  stiffness: 400,
  mass: 1,
  restDelta: 0.001,
}

export const SmoothCursor = React.memo(function SmoothCursor({
  cursor = <DefaultCursorSVG />,
  springConfig = DEFAULT_SPRING,
}: SmoothCursorProps) {
  const hasFinePointer = useSyncExternalStore(
    subscribePointer,
    getFinePointerSnapshot,
    () => false
  )

  const lastMousePos = useRef<Position>({ x: -100, y: -100 })
  const velocity = useRef<Position>({ x: 0, y: 0 })
  const lastUpdateTime = useRef<number>(0)
  const previousAngle = useRef(0)
  const accumulatedRotation = useRef(0)
  const hasMovedRef = useRef(false)

  const cursorX = useSpring(-100, springConfig)
  const cursorY = useSpring(-100, springConfig)
  const rotation = useSpring(0, { ...springConfig, damping: 60, stiffness: 300 })
  const scale = useSpring(0, { ...springConfig, stiffness: 500, damping: 35 })

  useEffect(() => {
    if (!hasFinePointer) return

    let timeout: ReturnType<typeof setTimeout> | null = null
    let rafId = 0

    const smoothMouseMove = (e: MouseEvent) => {
      const now = performance.now()
      const currentPos = { x: e.clientX, y: e.clientY }

      if (!hasMovedRef.current) {
        hasMovedRef.current = true
        lastMousePos.current = currentPos
        lastUpdateTime.current = now
        cursorX.jump(currentPos.x)
        cursorY.jump(currentPos.y)
        scale.set(1)
        return
      }

      const deltaTime = now - lastUpdateTime.current
      if (deltaTime > 0) {
        velocity.current.x = (currentPos.x - lastMousePos.current.x) / deltaTime
        velocity.current.y = (currentPos.y - lastMousePos.current.y) / deltaTime
      }
      lastUpdateTime.current = now
      lastMousePos.current = currentPos

      cursorX.set(currentPos.x)
      cursorY.set(currentPos.y)

      const speed = Math.hypot(velocity.current.x, velocity.current.y)
      if (speed > 0.1) {
        const currentAngle =
          Math.atan2(velocity.current.y, velocity.current.x) * (180 / Math.PI) + 90
        let angleDiff = currentAngle - previousAngle.current
        if (angleDiff > 180) angleDiff -= 360
        if (angleDiff < -180) angleDiff += 360
        accumulatedRotation.current += angleDiff
        rotation.set(accumulatedRotation.current)
        previousAngle.current = currentAngle
        scale.set(0.95)

        if (timeout !== null) clearTimeout(timeout)
        timeout = setTimeout(() => {
          scale.set(1)
        }, 150)
      }
    }

    const throttledMouseMove = (e: MouseEvent) => {
      if (rafId) return
      rafId = window.requestAnimationFrame(() => {
        smoothMouseMove(e)
        rafId = 0
      })
    }

    window.addEventListener("mousemove", throttledMouseMove, { passive: true })

    return () => {
      window.removeEventListener("mousemove", throttledMouseMove)
      if (rafId) window.cancelAnimationFrame(rafId)
      if (timeout !== null) clearTimeout(timeout)
    }
  }, [hasFinePointer, cursorX, cursorY, rotation, scale])

  if (!hasFinePointer) return null

  return (
    <motion.div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        x: cursorX,
        y: cursorY,
        translateX: "-50%",
        translateY: "-50%",
        rotate: rotation,
        scale,
        zIndex: 9999,
        pointerEvents: "none",
        willChange: "transform",
      }}
      className="text-foreground"
    >
      {cursor}
    </motion.div>
  )
})
SmoothCursor.displayName = "SmoothCursor"
