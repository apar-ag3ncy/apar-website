/**
 * components/sections/Hero3D.tsx
 *
 * Apar hero. Award-portfolio composition:
 *
 *   ┌─────────────────────────────────────────────────────────────────┐
 *   │ A apar.            · · · ·            ● Open for work · Menu ·· │  ← top
 *   │                                                                 │
 *   │   ─── (Studio est. 2021)                                        │  ← eyebrow
 *   │                                                                 │
 *   │   Independent                                                   │  ← oversized
 *   │   by design.                                                    │     headline
 *   │                                                                 │     (fills L 8/12)
 *   │                                                                 │
 *   │                                  ┌────────────────────────────┐ │
 *   │                                  │ body paragraph · 38ch       │ │  ← right rail
 *   │                                  │ ● Our approach              │ │     (bottom-right)
 *   │                                  └────────────────────────────┘ │
 *   │                                                                 │
 *   │ Identity · Web · Motion · Product       ↓ Scroll to explore     │  ← bottom band
 *   └─────────────────────────────────────────────────────────────────┘
 *
 * Decorative layer: a single thick orange ribbon S-curving across the
 * left half behind the headline + a soft fat orange glow blob bottom-left.
 *
 * All copy is original to Apar. The compositional patterns (sticky chrome,
 * pagination dots, oversized type, ribbon, scroll hint, services strip)
 * are widespread conventions across award-portfolio sites.
 */

"use client";

import Link from "next/link";

import { Magnetic } from "@/components/cursor/Magnetic";
import { WordReveal } from "@/components/animations/WordReveal";
import { BlurFade } from "@/components/magicui/blur-fade";
import { Container } from "@/components/ui/Container";
import { cn } from "@/lib/utils";

export interface Hero3DProps {
  eyebrow?: string;
  /** Multi-line headline. `\n` forces a line break. */
  heading?: string;
  body?: string;
  primary?: { label: string; href: string };
  statusLabel?: string;
  /** Disciplines strip shown in the bottom band. */
  services?: string[];
}

function PlusMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "select-none text-[#0A0A0B]/40 [font:600_14px/1_ui-monospace,SFMono-Regular,Menlo,monospace]",
        className,
      )}
    >
      +
    </span>
  );
}

export default function Hero3D({
  eyebrow = "(Studio est. 2021)",
  heading = "Independent\nby design.",
  body = "A design and technology studio for founders who care about every detail. Small teams, real ownership, work that ships.",
  primary = { label: "Our approach", href: "/about" },
  statusLabel = "Open for new work",
  services = ["Identity", "Web", "Motion", "Product"],
}: Hero3DProps) {
  return (
    <section
      id="hero"
      className="relative isolate min-h-[100svh] overflow-hidden bg-[#FAF7F2] text-[#0A0A0B]"
    >
      {/* DECOR — thick orange ribbon S-curving across the left half */}
      <svg
        aria-hidden
        viewBox="0 0 1600 900"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        <defs>
          <linearGradient id="hero-ribbon-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFB088" />
            <stop offset="40%" stopColor="#FF6B35" />
            <stop offset="80%" stopColor="#E5572A" />
            <stop offset="100%" stopColor="#FF8A5C" />
          </linearGradient>
          <filter id="hero-ribbon-glow" x="-15%" y="-30%" width="130%" height="160%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="22" />
          </filter>
          <filter id="hero-ribbon-shadow" x="-5%" y="-15%" width="110%" height="130%">
            <feGaussianBlur in="SourceAlpha" stdDeviation="4" />
            <feOffset dx="0" dy="6" />
            <feComponentTransfer>
              <feFuncA type="linear" slope="0.22" />
            </feComponentTransfer>
            <feMerge>
              <feMergeNode />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Soft fat glow underlay — lives in the right negative space,
            does NOT cross through the headline on the left. */}
        <path
          className="hero-ribbon-idle"
          d="M 1750 120 C 1450 280, 1300 560, 1140 700 S 920 880, 760 940"
          fill="none"
          stroke="#FF6B35"
          strokeWidth={70}
          strokeLinecap="round"
          opacity={0.25}
          filter="url(#hero-ribbon-glow)"
        />
        {/* Main thick gradient ribbon */}
        <path
          className="hero-ribbon-idle"
          d="M 1750 120 C 1450 280, 1300 560, 1140 700 S 920 880, 760 940"
          fill="none"
          stroke="url(#hero-ribbon-grad)"
          strokeWidth={24}
          strokeLinecap="round"
          filter="url(#hero-ribbon-shadow)"
        />
      </svg>

      {/* Bottom-left soft orange blob — anchors the composition */}
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-[20%] -left-[10%] h-[55%] w-[45%] rounded-full bg-[#FF6B35]/12 blur-[80px]"
      />

      {/* TOP CHROME — secondary row under the existing Navigation */}
      <div className="absolute inset-x-0 top-0 z-20 pt-[88px] md:pt-[100px]">
        <Container size="7xl">
          <div className="flex items-center justify-between">
            {/* Pagination dots — hint at the page's section depth */}
            <div className="flex items-center gap-2">
              {[0, 1, 2, 3].map((i) => (
                <span
                  key={i}
                  aria-hidden
                  className={cn(
                    "h-[5px] w-[5px] rounded-full",
                    i === 0 ? "bg-[#0A0A0B]" : "bg-[#0A0A0B]/20",
                  )}
                />
              ))}
            </div>

            <div className="flex items-center gap-3 text-[10px] uppercase tracking-[0.22em] text-[#0A0A0B]/55">
              <PlusMark />
              <span>Scroll to explore</span>
              <PlusMark />
            </div>

            <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.22em] text-[#0A0A0B]/65">
              <span className="relative inline-flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full rounded-full bg-[#FF6B35] opacity-75 motion-safe:animate-ping" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#FF6B35]" />
              </span>
              <span>{statusLabel}</span>
            </div>
          </div>
        </Container>
      </div>

      {/* MAIN — 12-col grid, headline left 8, body+CTA right 4 bottom-aligned */}
      <div className="relative z-10 flex min-h-[100svh] items-center pt-40 md:pt-44 pb-32">
        <Container size="7xl">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-12 items-end">
            {/* Left: eyebrow + oversized headline */}
            <div className="md:col-span-9">
              <BlurFade delay={0.1}>
                <div className="flex items-center gap-3 text-[10px] uppercase tracking-[0.24em] text-[#0A0A0B]/60">
                  <span className="inline-block h-px w-8 bg-[#FF6B35]" />
                  <span>{eyebrow}</span>
                </div>
              </BlurFade>

              <WordReveal
                text={heading}
                as="h1"
                trigger="mount"
                delay={0.25}
                stagger={0.07}
                durationMs={1200}
                className={cn(
                  "mt-6 md:mt-8",
                  "font-bold tracking-[-0.04em] leading-[0.88]",
                  "text-[clamp(3rem,9vw,8.5rem)]",
                  "text-[#0A0A0B]",
                )}
              />
            </div>

            {/* Right: body + magnetic CTA pill, bottom-aligned */}
            <div className="md:col-span-3 md:pb-6">
              <BlurFade delay={0.6}>
                <p className="max-w-[34ch] text-base md:text-[17px] leading-[1.55] text-[#0A0A0B]/75">
                  {body}
                </p>
              </BlurFade>

              <BlurFade delay={0.8}>
                <div className="mt-7">
                  <Magnetic strength={20} radius={100}>
                    <Link
                      href={primary.href}
                      data-cursor-label="Go"
                      className={cn(
                        "group inline-flex items-center gap-3 rounded-full",
                        "bg-[#0A0A0B] text-[#FAF7F2] pl-3 pr-6 py-3",
                        "text-[11px] font-medium tracking-[0.2em] uppercase",
                        "transition-colors duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
                        "hover:bg-[#FF6B35]",
                        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B35] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF7F2]",
                      )}
                    >
                      <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#FAF7F2]/10 transition-colors duration-300 group-hover:bg-[#FAF7F2]/20">
                        <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#FF6B35] transition-colors duration-300 group-hover:bg-[#FAF7F2]" />
                      </span>
                      <span>{primary.label}</span>
                    </Link>
                  </Magnetic>
                </div>
              </BlurFade>
            </div>
          </div>
        </Container>
      </div>

      {/* BOTTOM BAND — services strip + scroll hint */}
      <div className="absolute inset-x-0 bottom-0 z-20 pb-6 md:pb-8">
        <Container size="7xl">
          <div className="flex items-end justify-between gap-6 border-t border-[#0A0A0B]/10 pt-5">
            <ul className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[11px] uppercase tracking-[0.22em] text-[#0A0A0B]/70">
              {services.map((s, i) => (
                <li key={s} className="flex items-center gap-6">
                  <span>{s}</span>
                  {i < services.length - 1 && (
                    <span aria-hidden className="text-[#FF6B35]/80">·</span>
                  )}
                </li>
              ))}
            </ul>

            <a
              href="#hero-end"
              onClick={(e) => {
                e.preventDefault();
                if (typeof window !== "undefined") {
                  window.scrollTo({
                    top: window.innerHeight,
                    behavior: "smooth",
                  });
                }
              }}
              className="group inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-[#0A0A0B]/70 hover:text-[#FF6B35] transition-colors duration-300"
            >
              <span>Scroll to explore</span>
              <span
                aria-hidden
                className="inline-block transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-y-1 motion-safe:animate-bounce"
              >
                ↓
              </span>
            </a>
          </div>
        </Container>
      </div>

      <span id="hero-end" className="sr-only">End of hero</span>

      {/* Idle ribbon morph — gentle breathing */}
      <style jsx global>{`
        @keyframes heroRibbonIdle {
          0%, 100% {
            transform: translate3d(0, 0, 0);
          }
          50% {
            transform: translate3d(-1.5%, 2%, 0);
          }
        }
        .hero-ribbon-idle {
          animation: heroRibbonIdle 14s ease-in-out infinite;
          transform-origin: center;
        }
        @media (prefers-reduced-motion: reduce) {
          .hero-ribbon-idle {
            animation: none !important;
          }
        }
      `}</style>
    </section>
  );
}
