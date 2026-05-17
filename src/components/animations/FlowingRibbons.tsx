/**
 * components/animations/FlowingRibbons.tsx
 *
 * Lightweight, all-SVG flowing line ornaments. No WebGL, no Three.js — just
 * curved paths with animated stroke-dashoffset and a slow drift transform.
 *
 * Use this as a decorative layer inside a `position: relative` parent. The
 * SVG fills its container and does not capture pointer events.
 *
 * The visual:
 *   - 3–5 long, slow, sinusoidal curves cross the section diagonally
 *   - Each curve is a hairline stroke in brand orange with a soft glow
 *   - Dashoffset animates over a long duration so the strokes appear to flow
 *   - Each curve has its own delay + duration to avoid mechanical sync
 *
 * Honors `prefers-reduced-motion` by rendering one static frame.
 */

"use client";

import { useId } from "react";

import { cn } from "@/lib/utils";

export interface FlowingRibbonsProps {
  /** Stroke color. Defaults to brand orange. */
  color?: string;
  /** Stroke width in px. Default 1.25. */
  strokeWidth?: number;
  /** Base opacity (0–1). Default 0.55. */
  opacity?: number;
  /** Number of curves to draw. Default 5. */
  count?: number;
  /** Optional className for the absolutely-positioned container. */
  className?: string;
}

/** Deterministic pseudo-random in [0,1) from an integer seed. */
function rand(seed: number) {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

/**
 * Build a long sinusoidal Bezier path that crosses the viewBox diagonally.
 * viewBox is 0 0 1600 600 by convention.
 */
function buildPath(seed: number): string {
  const y0 = 80 + rand(seed) * 440;
  const y1 = 80 + rand(seed + 1) * 440;
  const c1y = y0 + (rand(seed + 2) - 0.5) * 320;
  const c2y = y1 + (rand(seed + 3) - 0.5) * 320;
  const c1x = 400 + rand(seed + 4) * 200;
  const c2x = 1000 + rand(seed + 5) * 200;
  return `M -100 ${y0.toFixed(1)} C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, 1700 ${y1.toFixed(1)}`;
}

export function FlowingRibbons({
  color = "#FF6B35",
  strokeWidth = 1.25,
  opacity = 0.55,
  count = 5,
  className,
}: FlowingRibbonsProps) {
  const uid = useId();
  const filterId = `glow-${uid.replace(/[:]/g, "")}`;
  const paths = Array.from({ length: count }, (_, i) => ({
    d: buildPath(i + 1),
    duration: 18 + rand(i + 11) * 12, // 18–30s
    delay: -rand(i + 21) * 14, // negative for staggered start
    dash: 280 + Math.round(rand(i + 31) * 220),
    gap: 480 + Math.round(rand(i + 41) * 360),
    driftDur: 22 + rand(i + 51) * 10,
    driftDelay: -rand(i + 61) * 10,
    opacityMod: 0.55 + rand(i + 71) * 0.45,
  }));

  return (
    <div
      aria-hidden
      className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}
    >
      <svg
        viewBox="0 0 1600 600"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full"
      >
        <defs>
          <filter id={filterId} x="-10%" y="-30%" width="120%" height="160%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="1.2" />
          </filter>
        </defs>
        <g style={{ opacity }} filter={`url(#${filterId})`}>
          {paths.map((p, i) => (
            <g
              key={i}
              className="flowing-ribbon-drift"
              style={{
                animationDuration: `${p.driftDur}s`,
                animationDelay: `${p.driftDelay}s`,
                transformOrigin: "50% 50%",
              }}
            >
              <path
                d={p.d}
                fill="none"
                stroke={color}
                strokeWidth={strokeWidth}
                strokeLinecap="round"
                style={{
                  opacity: p.opacityMod,
                  strokeDasharray: `${p.dash} ${p.gap}`,
                  animation: `flowingRibbonDash ${p.duration}s linear ${p.delay}s infinite`,
                }}
              />
            </g>
          ))}
        </g>
      </svg>

      {/* Keyframes scoped via global style; cheap and avoids tailwind plugin work. */}
      <style jsx global>{`
        @keyframes flowingRibbonDash {
          from {
            stroke-dashoffset: 0;
          }
          to {
            stroke-dashoffset: -1600;
          }
        }
        @keyframes flowingRibbonDrift {
          0% {
            transform: translate3d(0, 0, 0);
          }
          50% {
            transform: translate3d(-1.5%, -1%, 0);
          }
          100% {
            transform: translate3d(0, 0, 0);
          }
        }
        .flowing-ribbon-drift {
          animation-name: flowingRibbonDrift;
          animation-timing-function: ease-in-out;
          animation-iteration-count: infinite;
          will-change: transform;
        }
        @media (prefers-reduced-motion: reduce) {
          .flowing-ribbon-drift {
            animation: none !important;
          }
          .flowing-ribbon-drift path {
            animation: none !important;
          }
        }
      `}</style>
    </div>
  );
}
