"use client"

import React, { type CSSProperties } from "react"
import type { ThemeType } from "@/store/useTimerStore"
import { cn } from "@/lib/utils"

interface BiomeLayerProps {
  theme: ThemeType
  animate: boolean
  isRunning: boolean
}

interface VoidParticle {
  top: string
  left: string
  size: number
  opacity: number
  duration: string
  delay: string
  variant: "a" | "b"
  depth: "far" | "mid" | "near"
}

interface VoidGlint {
  top: string
  left: string
  size: number
  duration: string
  delay: string
}

interface VoidComet {
  top: string
  left: string
  duration: string
  delay: string
  tailWidth: number
}

interface EmberMote {
  bottom: string
  left: string
  size: number
  opacity: number
  duration: string
  delay: string
  variant: "a" | "b"
  tone: "hot" | "mid" | "soft"
}

// ============================================================================
// Ender Biome — 3 depth planes of void particles + crystalline glints + fine comets
// ============================================================================
const ENDER_PARTICLES: VoidParticle[] = [
  // Far depth plane (small, slow, delicate)
  { top: "16%", left: "14%", size: 2.5, opacity: 0.42, duration: "22s", delay: "-4s", variant: "a", depth: "far" },
  { top: "28%", left: "82%", size: 2, opacity: 0.38, duration: "24s", delay: "-11s", variant: "b", depth: "far" },
  { top: "68%", left: "18%", size: 2.5, opacity: 0.4, duration: "20s", delay: "-7s", variant: "b", depth: "far" },
  { top: "76%", left: "78%", size: 2, opacity: 0.36, duration: "23s", delay: "-15s", variant: "a", depth: "far" },
  { top: "46%", left: "8%", size: 2.5, opacity: 0.42, duration: "21s", delay: "-2s", variant: "a", depth: "far" },
  { top: "52%", left: "90%", size: 2, opacity: 0.38, duration: "25s", delay: "-18s", variant: "b", depth: "far" },
  // Mid depth plane (luminous violet motes)
  { top: "22%", left: "26%", size: 3.5, opacity: 0.68, duration: "16s", delay: "-3s", variant: "a", depth: "mid" },
  { top: "34%", left: "72%", size: 3.5, opacity: 0.64, duration: "17s", delay: "-9s", variant: "b", depth: "mid" },
  { top: "64%", left: "30%", size: 3, opacity: 0.62, duration: "15s", delay: "-12s", variant: "a", depth: "mid" },
  { top: "72%", left: "66%", size: 3.5, opacity: 0.66, duration: "18s", delay: "-5s", variant: "b", depth: "mid" },
  { top: "40%", left: "16%", size: 3, opacity: 0.58, duration: "16.5s", delay: "-14s", variant: "b", depth: "mid" },
  { top: "58%", left: "84%", size: 3.5, opacity: 0.62, duration: "14.5s", delay: "-6s", variant: "a", depth: "mid" },
  { top: "14%", left: "58%", size: 3, opacity: 0.56, duration: "17.5s", delay: "-10s", variant: "b", depth: "mid" },
  // Near depth plane (soft radial bokeh motes — depth illusion without CSS filter:blur)
  { top: "26%", left: "10%", size: 7, opacity: 0.72, duration: "13s", delay: "-2s", variant: "a", depth: "near" },
  { top: "78%", left: "24%", size: 6.5, opacity: 0.66, duration: "14s", delay: "-8s", variant: "b", depth: "near" },
  { top: "20%", left: "86%", size: 7, opacity: 0.68, duration: "12.5s", delay: "-5.5s", variant: "b", depth: "near" },
  { top: "66%", left: "80%", size: 6, opacity: 0.64, duration: "13.5s", delay: "-11s", variant: "a", depth: "near" },
  { top: "82%", left: "54%", size: 6.5, opacity: 0.6, duration: "14.5s", delay: "-4s", variant: "a", depth: "near" },
]

const ENDER_GLINTS: VoidGlint[] = [
  { top: "18%", left: "22%", size: 12, duration: "6.4s", delay: "-1.2s" },
  { top: "24%", left: "76%", size: 14, duration: "7.8s", delay: "-4.5s" },
  { top: "70%", left: "16%", size: 11, duration: "6.9s", delay: "-2.8s" },
  { top: "62%", left: "84%", size: 13, duration: "8.2s", delay: "-5.6s" },
  { top: "38%", left: "88%", size: 10, duration: "7.1s", delay: "-0.7s" },
]

const ENDER_COMETS: VoidComet[] = [
  { top: "8%", left: "14%", duration: "12.5s", delay: "-2.4s", tailWidth: 135 },
  { top: "22%", left: "58%", duration: "15.5s", delay: "-8.8s", tailWidth: 155 },
  { top: "4%", left: "40%", duration: "18.0s", delay: "-14.2s", tailWidth: 120 },
]

// ============================================================================
// Ember Biome — Irregular rising warm embers
// ============================================================================
const EMBER_MOTES: EmberMote[] = [
  { bottom: "4%", left: "10%", size: 3, opacity: 0.72, duration: "14s", delay: "-2s", variant: "a", tone: "mid" },
  { bottom: "2%", left: "18%", size: 4.5, opacity: 0.82, duration: "12s", delay: "-6.5s", variant: "b", tone: "hot" },
  { bottom: "8%", left: "27%", size: 2.5, opacity: 0.62, duration: "16.5s", delay: "-10s", variant: "a", tone: "soft" },
  { bottom: "0%", left: "35%", size: 3.5, opacity: 0.74, duration: "13.5s", delay: "-3.8s", variant: "b", tone: "mid" },
  { bottom: "6%", left: "44%", size: 2.5, opacity: 0.58, duration: "17.5s", delay: "-12.2s", variant: "a", tone: "soft" },
  { bottom: "2%", left: "53%", size: 4, opacity: 0.78, duration: "12.8s", delay: "-8.1s", variant: "b", tone: "hot" },
  { bottom: "5%", left: "62%", size: 3, opacity: 0.68, duration: "15.2s", delay: "-1.5s", variant: "a", tone: "mid" },
  { bottom: "1%", left: "70%", size: 4.5, opacity: 0.8, duration: "11.8s", delay: "-5.2s", variant: "b", tone: "hot" },
  { bottom: "7%", left: "79%", size: 2.5, opacity: 0.6, duration: "16.8s", delay: "-13.4s", variant: "a", tone: "soft" },
  { bottom: "3%", left: "88%", size: 3.5, opacity: 0.72, duration: "14.2s", delay: "-7.6s", variant: "b", tone: "mid" },
  { bottom: "10%", left: "14%", size: 2.5, opacity: 0.54, duration: "18s", delay: "-15s", variant: "b", tone: "soft" },
  { bottom: "4%", left: "24%", size: 3, opacity: 0.66, duration: "13.2s", delay: "-9.3s", variant: "a", tone: "mid" },
  { bottom: "2%", left: "74%", size: 3, opacity: 0.68, duration: "14.8s", delay: "-11.4s", variant: "a", tone: "mid" },
  { bottom: "6%", left: "84%", size: 4, opacity: 0.76, duration: "12.4s", delay: "-4.1s", variant: "b", tone: "hot" },
]

// ============================================================================
// Zen Ocean — Concentric water ripples
// ============================================================================
const ZEN_RIPPLES = [
  { size: 320, opacity: 0.16, duration: "9.5s", delay: "0s" },
  { size: 460, opacity: 0.12, duration: "10.8s", delay: "-2.2s" },
  { size: 610, opacity: 0.09, duration: "12.0s", delay: "-4.6s" },
  { size: 770, opacity: 0.065, duration: "13.2s", delay: "-7.1s" },
  { size: 940, opacity: 0.045, duration: "14.5s", delay: "-9.4s" },
]

const EnderBiome = React.memo(function EnderBiome({
  animate,
}: {
  animate: boolean
}) {
  return (
    <>
      {/* 3 Depth Planes of Void Particles */}
      {ENDER_PARTICLES.map((p, idx) => (
        <span
          key={`ender-p-${idx}`}
          className={cn(
            "absolute rounded-full",
            animate && (p.variant === "a" ? "animate-ender-a" : "animate-ender-b")
          )}
          style={
            {
              top: p.top,
              left: p.left,
              width: `${p.size}px`,
              height: `${p.size}px`,
              opacity: animate ? undefined : p.opacity * 0.65,
              "--mote-op": p.opacity,
              animationDuration: animate ? p.duration : undefined,
              animationDelay: animate ? p.delay : undefined,
              background:
                p.depth === "near"
                  ? "radial-gradient(circle, var(--biome-highlight) 0%, var(--biome-primary) 42%, transparent 74%)"
                  : p.depth === "mid"
                    ? "var(--biome-primary)"
                    : "var(--biome-secondary)",
            } as CSSProperties
          }
        />
      ))}

      {/* Crystalline 4-point Void Glints */}
      {ENDER_GLINTS.map((g, idx) => (
        <span
          key={`ender-g-${idx}`}
          className={cn("absolute", animate && "animate-ender-glint")}
          style={{
            top: g.top,
            left: g.left,
            width: `${g.size}px`,
            height: `${g.size}px`,
            opacity: animate ? undefined : 0.35,
            animationDuration: animate ? g.duration : undefined,
            animationDelay: animate ? g.delay : undefined,
          }}
        >
          <span
            className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2"
            style={{
              background:
                "linear-gradient(to bottom, transparent, var(--biome-highlight), transparent)",
            }}
          />
          <span
            className="absolute top-1/2 left-0 h-px w-full -translate-y-1/2"
            style={{
              background:
                "linear-gradient(to right, transparent, var(--biome-highlight), transparent)",
            }}
          />
        </span>
      ))}

      {/* Occasional Fine Ender Comets (strictly transform + opacity, zero box-shadow) */}
      {animate &&
        ENDER_COMETS.map((c, idx) => (
          <span
            key={`ender-c-${idx}`}
            className="animate-ender-comet absolute size-[3px] rounded-full"
            style={{
              top: c.top,
              left: c.left,
              animationDuration: c.duration,
              animationDelay: c.delay,
              backgroundColor: "var(--biome-highlight)",
            }}
          >
            <span
              className="absolute left-1/2 top-1/2 h-px -translate-y-1/2"
              style={{
                width: `${c.tailWidth}px`,
                background:
                  "linear-gradient(to right, var(--biome-primary), transparent)",
              }}
            />
          </span>
        ))}
    </>
  )
})
EnderBiome.displayName = "EnderBiome"

const EmberBiome = React.memo(function EmberBiome({
  animate,
}: {
  animate: boolean
}) {
  return (
    <>
      {EMBER_MOTES.map((m, idx) => (
        <span
          key={`ember-${idx}`}
          className={cn(
            "absolute rounded-full",
            animate && (m.variant === "a" ? "animate-ember-a" : "animate-ember-b")
          )}
          style={
            {
              bottom: animate ? m.bottom : `${14 + ((idx * 17) % 68)}%`,
              left: m.left,
              width: `${m.size}px`,
              height: `${m.size}px`,
              opacity: animate ? undefined : m.opacity * 0.45,
              "--ember-op": m.opacity,
              animationDuration: animate ? m.duration : undefined,
              animationDelay: animate ? m.delay : undefined,
              background:
                m.tone === "hot"
                  ? "radial-gradient(circle, var(--biome-highlight) 0%, var(--biome-primary) 55%, transparent 80%)"
                  : m.tone === "mid"
                    ? "var(--biome-primary)"
                    : "var(--biome-secondary)",
            } as CSSProperties
          }
        />
      ))}
    </>
  )
})
EmberBiome.displayName = "EmberBiome"

const ZenOceanBiome = React.memo(function ZenOceanBiome({
  animate,
}: {
  animate: boolean
}) {
  return (
    <>
      {/* Subtle concentric living-water ripples (zero shadows, pure scale + opacity) */}
      <div className="absolute inset-0 mask-[radial-gradient(circle_at_center,black_25%,transparent_78%)]">
        {ZEN_RIPPLES.map((r, idx) => (
          <span
            key={`zen-r-${idx}`}
            className={cn(
              "absolute top-1/2 left-1/2 rounded-full border",
              animate && "animate-zen-ripple"
            )}
            style={
              {
                width: `${r.size}px`,
                height: `${r.size}px`,
                borderColor: "var(--biome-primary)",
                opacity: r.opacity,
                "--ripple-op": r.opacity,
                transform: "translate3d(-50%, -50%, 0)",
                animationDuration: animate ? r.duration : undefined,
                animationDelay: animate ? r.delay : undefined,
              } as CSSProperties
            }
          />
        ))}
      </div>

      {/* Two subtle horizontal water caustic light reflections (faded cleanly before edges) */}
      <div
        className={cn(
          "absolute top-[18%] left-[4%] h-[28vh] w-[92vw] rounded-full",
          animate && "animate-zen-caustic"
        )}
        style={{
          background:
            "radial-gradient(ellipse 46% 42% at 50% 50%, var(--biome-highlight) 0%, transparent 70%)",
          opacity: animate ? undefined : 0.24,
        }}
      />
      <div
        className={cn(
          "absolute bottom-[16%] left-[8%] h-[26vh] w-[84vw] rounded-full",
          animate && "animate-zen-caustic"
        )}
        style={{
          background:
            "radial-gradient(ellipse 46% 42% at 50% 50%, var(--orb-2) 0%, transparent 70%)",
          animationDelay: animate ? "-8s" : undefined,
          opacity: animate ? undefined : 0.22,
        }}
      />
    </>
  )
})
ZenOceanBiome.displayName = "ZenOceanBiome"

const MatchaBiome = React.memo(function MatchaBiome({
  animate,
}: {
  animate: boolean
}) {
  return (
    <div className="absolute inset-0 mask-[radial-gradient(ellipse_92%_86%_at_50%_46%,black_38%,transparent_96%)]">
      {/* Komorebi filtered sunlight beams — elongated radial gradients so all 4 edges dissolve organically */}
      <div
        className={cn(
          "absolute -top-[22%] -left-[4%] h-[140vh] w-[42vw]",
          animate && "animate-komorebi-a"
        )}
        style={{
          background:
            "radial-gradient(ellipse 32% 48% at 50% 48%, var(--biome-highlight) 0%, var(--biome-primary) 42%, transparent 72%)",
          transform: animate ? undefined : "rotate(-25deg)",
          opacity: animate ? undefined : 0.65,
        }}
      />
      <div
        className={cn(
          "absolute -top-[18%] left-[26%] h-[145vh] w-[46vw]",
          animate && "animate-komorebi-b"
        )}
        style={{
          background:
            "radial-gradient(ellipse 30% 48% at 50% 50%, var(--biome-primary) 0%, var(--biome-secondary) 44%, transparent 72%)",
          transform: animate ? undefined : "rotate(-28deg)",
          opacity: animate ? undefined : 0.62,
        }}
      />
      <div
        className={cn(
          "absolute -top-[20%] left-[56%] h-[138vh] w-[44vw]",
          animate && "animate-komorebi-a"
        )}
        style={{
          background:
            "radial-gradient(ellipse 32% 48% at 50% 46%, var(--biome-highlight) 0%, var(--biome-secondary) 42%, transparent 72%)",
          animationDelay: animate ? "-11s" : undefined,
          transform: animate ? undefined : "rotate(-24deg)",
          opacity: animate ? undefined : 0.58,
        }}
      />
      {/* Warm dappled sunlit pool near upper center-right */}
      <div
        className={cn(
          "absolute top-[8%] right-[12%] h-[46vh] w-[48vw] rounded-full",
          animate && "animate-aurora-c"
        )}
        style={{
          background:
            "radial-gradient(ellipse 48% 48% at 50% 50%, var(--biome-highlight) 0%, transparent 68%)",
          opacity: animate ? 0.55 : 0.42,
        }}
      />
    </div>
  )
})
MatchaBiome.displayName = "MatchaBiome"

/**
 * Renders the base volumetric radial aurora + biome-specific living CSS layer.
 * Uses smooth opacity settling when paused instead of hard freezing animations.
 */
export const AmbientBiomes = React.memo(function AmbientBiomes({
  theme,
  animate,
  isRunning,
}: BiomeLayerProps) {
  const isPaper = theme === "paper"
  const shouldAnimate = animate && !isPaper

  return (
    <>
      {/* Base Volumetric Aurora (softly settles opacity when paused, blooms when running) */}
      <div
        className={cn(
          "absolute inset-0 transition-opacity duration-[1400ms] ease-out",
          isPaper || !animate || isRunning ? "opacity-100" : "opacity-70"
        )}
      >
        <div
          className={cn(
            "absolute -top-[20%] -left-[12%] h-[74vh] w-[86vw] rounded-full",
            shouldAnimate && "animate-aurora-a"
          )}
          style={{
            background:
              "radial-gradient(ellipse at center, var(--orb-1) 0%, transparent 66%)",
          }}
        />
        <div
          className={cn(
            "absolute -bottom-[22%] -right-[10%] h-[74vh] w-[84vw] rounded-full",
            shouldAnimate && "animate-aurora-b"
          )}
          style={{
            background:
              "radial-gradient(ellipse at center, var(--orb-2) 0%, transparent 66%)",
          }}
        />
        <div
          className={cn(
            "absolute top-[22%] left-[16%] h-[60vh] w-[66vw] rounded-full",
            shouldAnimate && "animate-aurora-c"
          )}
          style={{
            background:
              "radial-gradient(ellipse at center, var(--orb-3) 0%, transparent 68%)",
          }}
        />
      </div>

      {/* Biome-Specific Living Layer (Paper stays completely still & serene) */}
      {!isPaper && (
        <div
          className={cn(
            "absolute inset-0 transition-opacity duration-[1400ms] ease-out",
            !animate ? "opacity-100" : isRunning ? "opacity-100" : "opacity-35"
          )}
        >
          {theme === "enderman" && <EnderBiome animate={animate} />}
          {theme === "galaxy" && <EmberBiome animate={animate} />}
          {theme === "zen" && <ZenOceanBiome animate={animate} />}
          {theme === "matcha" && <MatchaBiome animate={animate} />}
        </div>
      )}
    </>
  )
})
AmbientBiomes.displayName = "AmbientBiomes"
