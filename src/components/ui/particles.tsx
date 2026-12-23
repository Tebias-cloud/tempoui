"use client"

import React, { useEffect, useRef, type ComponentPropsWithoutRef } from "react"
import { cn } from "@/lib/utils"

interface ParticlesProps extends ComponentPropsWithoutRef<"div"> {
  className?: string
  quantity?: number
  staticity?: number
  ease?: number
  size?: number
  refresh?: boolean
  color?: string
  vx?: number
  vy?: number
}

interface Circle {
  x: number
  y: number
  translateX: number
  translateY: number
  size: number
  alpha: number
  targetAlpha: number
  dx: number
  dy: number
  magnetism: number
}

const TARGET_FPS = 30
const FRAME_INTERVAL_MS = 1000 / TARGET_FPS
const TWO_PI = Math.PI * 2
const PIXELS_PER_PARTICLE = 18000
const MIN_PARTICLES = 24

function hexToRgb(hex: string): [number, number, number] {
  let clean = hex.replace("#", "")
  if (clean.length === 3) {
    clean = clean
      .split("")
      .map((char) => char + char)
      .join("")
  }
  const hexInt = parseInt(clean, 16)
  return [(hexInt >> 16) & 255, (hexInt >> 8) & 255, hexInt & 255]
}

function resetCircle(
  circle: Circle,
  width: number,
  height: number,
  baseSize: number
): void {
  circle.x = Math.random() * width
  circle.y = Math.random() * height
  circle.translateX = 0
  circle.translateY = 0
  circle.size = Math.floor(Math.random() * 2) + baseSize
  circle.alpha = 0
  circle.targetAlpha = Math.round((Math.random() * 0.6 + 0.1) * 10) / 10
  circle.dx = (Math.random() - 0.5) * 0.12
  circle.dy = (Math.random() - 0.5) * 0.12
  circle.magnetism = 0.1 + Math.random() * 4
}

function createCircle(width: number, height: number, baseSize: number): Circle {
  const circle: Circle = {
    x: 0,
    y: 0,
    translateX: 0,
    translateY: 0,
    size: baseSize,
    alpha: 0,
    targetAlpha: 0.4,
    dx: 0,
    dy: 0,
    magnetism: 1,
  }
  resetCircle(circle, width, height, baseSize)
  return circle
}

export const Particles: React.FC<ParticlesProps> = React.memo(function Particles({
  className = "",
  quantity = 120,
  staticity = 50,
  ease = 50,
  size = 0.4,
  refresh = false,
  color = "#ffffff",
  vx = 0,
  vy = 0,
  ...props
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const canvasContainerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const container = canvasContainerRef.current
    if (!canvas || !container) return

    const ctx = canvas.getContext("2d", { alpha: true })
    if (!ctx) return

    // Cap DPR to 1.5 to prevent excessive GPU fill-rate on high-DPI displays
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    const [r, g, b] = hexToRgb(color)
    const fillColor = `rgb(${r}, ${g}, ${b})`

    const mouse = { x: 0, y: 0 }
    const bounds = { left: 0, top: 0, w: 0, h: 0 }
    let circles: Circle[] = []
    let rafId: number | null = null
    let lastFrameTime = 0
    let isRunning = false

    const updateBoundsAndCanvas = () => {
      const rect = container.getBoundingClientRect()
      bounds.left = rect.left
      bounds.top = rect.top
      bounds.w = Math.max(1, container.offsetWidth)
      bounds.h = Math.max(1, container.offsetHeight)

      canvas.width = Math.floor(bounds.w * dpr)
      canvas.height = Math.floor(bounds.h * dpr)
      canvas.style.width = `${bounds.w}px`
      canvas.style.height = `${bounds.h}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      // Scale particle density responsibly to screen area
      const areaBudget = Math.round((bounds.w * bounds.h) / PIXELS_PER_PARTICLE)
      const targetCount = Math.max(MIN_PARTICLES, Math.min(quantity, areaBudget))

      circles = new Array<Circle>(targetCount)
      for (let i = 0; i < targetCount; i++) {
        circles[i] = createCircle(bounds.w, bounds.h, size)
      }
    }

    const handleMouseMove = (event: MouseEvent) => {
      const halfW = bounds.w * 0.5
      const halfH = bounds.h * 0.5
      const x = event.clientX - bounds.left - halfW
      const y = event.clientY - bounds.top - halfH
      if (x < halfW && x > -halfW && y < halfH && y > -halfH) {
        mouse.x = x
        mouse.y = y
      }
    }

    const renderFrame = (timestamp: number) => {
      if (!isRunning) return
      rafId = window.requestAnimationFrame(renderFrame)

      if (timestamp - lastFrameTime < FRAME_INTERVAL_MS) {
        return
      }
      lastFrameTime = timestamp

      const w = bounds.w
      const h = bounds.h
      ctx.clearRect(0, 0, w, h)
      ctx.fillStyle = fillColor

      const invEase = 1 / ease
      const count = circles.length

      for (let i = 0; i < count; i++) {
        const circle = circles[i]
        const cx = circle.x + circle.translateX
        const cy = circle.y + circle.translateY
        const radius = circle.size

        // Scalar edge distance without per-frame array allocation
        let closestEdge = cx - radius
        const rightDist = w - cx - radius
        if (rightDist < closestEdge) closestEdge = rightDist
        const topDist = cy - radius
        if (topDist < closestEdge) closestEdge = topDist
        const bottomDist = h - cy - radius
        if (bottomDist < closestEdge) closestEdge = bottomDist

        const edgeFactor = closestEdge * 0.05 // closestEdge / 20
        if (edgeFactor > 1) {
          circle.alpha += 0.03
          if (circle.alpha > circle.targetAlpha) {
            circle.alpha = circle.targetAlpha
          }
        } else {
          circle.alpha = edgeFactor > 0 ? circle.targetAlpha * edgeFactor : 0
        }

        circle.x += circle.dx + vx
        circle.y += circle.dy + vy
        circle.translateX +=
          (mouse.x / (staticity / circle.magnetism) - circle.translateX) * invEase
        circle.translateY +=
          (mouse.y / (staticity / circle.magnetism) - circle.translateY) * invEase

        if (circle.alpha > 0.01) {
          ctx.globalAlpha = circle.alpha
          ctx.beginPath()
          ctx.arc(
            circle.x + circle.translateX,
            circle.y + circle.translateY,
            radius,
            0,
            TWO_PI
          )
          ctx.fill()
        }

        if (
          circle.x < -radius ||
          circle.x > w + radius ||
          circle.y < -radius ||
          circle.y > h + radius
        ) {
          // Mutate in-place to avoid splice + GC allocation
          resetCircle(circle, w, h, size)
        }
      }

      ctx.globalAlpha = 1
    }

    const startLoop = () => {
      if (isRunning || document.visibilityState === "hidden") return
      isRunning = true
      lastFrameTime = 0
      rafId = window.requestAnimationFrame(renderFrame)
    }

    const stopLoop = () => {
      isRunning = false
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId)
        rafId = null
      }
    }

    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        stopLoop()
      } else {
        startLoop()
      }
    }

    updateBoundsAndCanvas()
    startLoop()

    window.addEventListener("resize", updateBoundsAndCanvas, { passive: true })
    window.addEventListener("mousemove", handleMouseMove, { passive: true })
    document.addEventListener("visibilitychange", handleVisibilityChange)

    return () => {
      stopLoop()
      window.removeEventListener("resize", updateBoundsAndCanvas)
      window.removeEventListener("mousemove", handleMouseMove)
      document.removeEventListener("visibilitychange", handleVisibilityChange)
    }
  }, [color, quantity, refresh, size, staticity, ease, vx, vy])

  return (
    <div
      className={cn("pointer-events-none will-change-transform transform-gpu", className)}
      ref={canvasContainerRef}
      aria-hidden="true"
      {...props}
    >
      <canvas ref={canvasRef} className="size-full block" />
    </div>
  )
})
Particles.displayName = "Particles"
