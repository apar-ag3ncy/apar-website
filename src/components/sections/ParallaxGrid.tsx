/**
 * components/sections/ParallaxGrid.tsx
 *
 * Trust + credibility band. Sits between the work showcase (ProjectsPreview)
 * and the process explainer (Process). A dark slab gives the page rhythm
 * against the surrounding cream sections.
 *
 * Composition is all shadcn + Magic UI primitives:
 *   - AnimatedGridPattern   — subtle background grid
 *   - WordReveal            — heading entrance
 *   - AuroraText            — accent word in heading
 *   - AnimatedShinyText     — eyebrow shimmer
 *   - Marquee (×2)          — opposing brand + recognition rails
 *   - MagicCard + BorderBeam + NumberTicker — credibility metric cards
 *   - BlurFade              — soft staggered enters
 */

"use client";

import { ArrowUpRight } from "lucide-react";

import { AnimatedGridPattern } from "@/components/magicui/animated-grid-pattern";
import { AnimatedShinyText } from "@/components/magicui/animated-shiny-text";
import { BlurFade } from "@/components/magicui/blur-fade";
import { BorderBeam } from "@/components/magicui/border-beam";
import { MagicCard } from "@/components/magicui/magic-card";
import { Marquee } from "@/components/magicui/marquee";
import { NumberTicker } from "@/components/magicui/number-ticker";
import { WordReveal } from "@/components/animations/WordReveal";
import { Container } from "@/components/ui/Container";
import { cn } from "@/lib/utils";

const PALETTE = {
  orange: "#FF6B35",
  orangeMid: "#FF8E5C",
  orangeLight: "#FFB088",
  offwhiteBase: "#FAF7F2", // section bg
  offwhiteHigh: "#FFFCF8", // cards
  offwhitePeach: "#FFEDDE", // accent tile
  warmInk: "#1A0F08", // body text
} as const;

const BRANDS = [
  "Northwind",
  "Voltaic",
  "Lumen Labs",
  "Stratus",
  "Field Notes",
  "Cardinal",
  "Atlas & Co.",
  "Halcyon",
  "Pivotal",
  "Sundial",
];

const RECOGNITIONS = [
  "Awwwards · SOTD",
  "FWA · Site of the Day",
  "CSS Design Awards",
  "Webby · Honoree",
  "Brand New · Featured",
  "Mindsparkle Mag",
  "TheFWA · Cult",
  "Communication Arts",
];

interface Metric {
  value: number;
  suffix?: string;
  prefix?: string;
  label: string;
  body: string;
  accent?: boolean;
}

const METRICS: Metric[] = [
  {
    value: 42,
    suffix: "+",
    label: "Brands shipped",
    body:
      "From seed-stage teams to publicly-listed groups — same standard, same team.",
    accent: true,
  },
  {
    value: 9,
    suffix: " yrs",
    label: "Average tenure",
    body:
      "The people who scope your project are the same people who ship it.",
  },
  {
    value: 14,
    suffix: " days",
    label: "Sprint cadence",
    body:
      "Tight sprints, visible progress, decisions made in the room — not the deck.",
  },
];

export default function ParallaxGrid() {
  return (
    <section
      id="trusted"
      className="relative overflow-hidden py-20 md:py-28"
      style={{ background: PALETTE.offwhiteBase, color: PALETTE.warmInk }}
      aria-labelledby="trusted-heading"
    >
      {/* Background grid */}
      <AnimatedGridPattern
        numSquares={32}
        maxOpacity={0.07}
        duration={3.4}
        repeatDelay={1.1}
        className={cn(
          "inset-x-0 inset-y-0 h-full",
          "fill-[#FF6B35]/40 stroke-[#FF6B35]/30",
          "[mask-image:radial-gradient(70%_55%_at_50%_50%,white,transparent)]",
        )}
      />

      {/* Soft radial glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 h-[420px] w-[680px] rounded-full blur-[160px]"
        style={{ background: `${PALETTE.orange}1A` }}
      />

      <Container size="7xl" className="relative">
        {/* Header */}
        <div className="md:grid md:grid-cols-12 md:gap-8 mb-14 md:mb-20 items-end">
          <div className="md:col-span-5">
            <BlurFade>
              <AnimatedShinyText
                shimmerWidth={140}
                className="text-xs uppercase tracking-[0.22em]"
              >
                Clients &amp; partners
              </AnimatedShinyText>
            </BlurFade>
            <span
              aria-hidden
              className="mt-3 block h-px w-16"
              style={{
                background: `linear-gradient(to right, ${PALETTE.orange}, transparent)`,
              }}
            />
          </div>
          <div className="md:col-span-7 mt-4 md:mt-0">
            <WordReveal
              text={"Trusted by teams\nthat ship."}
              as="h2"
              id="trusted-heading"
              delay={0.05}
              stagger={0.05}
              accentWords={["ship"]}
              className="font-semibold tracking-[-0.01em] leading-[1.05] text-[clamp(2.25rem,5vw,3.5rem)]"
              style={{ color: PALETTE.warmInk }}
            />
            <BlurFade delay={0.25}>
              <p
                className="mt-5 max-w-md text-base md:text-lg leading-relaxed"
                style={{ color: `${PALETTE.warmInk}A0` }}
              >
                We partner with brands that take craft seriously — and the
                people inside them who don&apos;t have time for agency theatre.
              </p>
            </BlurFade>
          </div>
        </div>
      </Container>

      {/* Brand marquee — top */}
      <div className="relative">
        <Marquee
          pauseOnHover
          repeat={3}
          className="[--duration:42s] [--gap:1.5rem] py-2"
        >
          {BRANDS.map((name) => (
            <BrandChip key={`top-${name}`} label={name} />
          ))}
        </Marquee>
        <EdgeFade side="left" />
        <EdgeFade side="right" />
      </div>

      {/* Recognition marquee — bottom, reverse */}
      <div className="relative mt-3">
        <Marquee
          reverse
          pauseOnHover
          repeat={3}
          className="[--duration:48s] [--gap:1.5rem] py-2"
        >
          {RECOGNITIONS.map((name) => (
            <BrandChip key={`bot-${name}`} label={name} variant="accent" />
          ))}
        </Marquee>
        <EdgeFade side="left" />
        <EdgeFade side="right" />
      </div>

      {/* Credibility metrics */}
      <Container size="7xl" className="relative mt-16 md:mt-24">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-5">
          {METRICS.map((m, i) => (
            <BlurFade key={m.label} delay={0.08 * i} yOffset={28}>
              <MetricCard metric={m} index={i} />
            </BlurFade>
          ))}
        </div>
      </Container>
    </section>
  );
}

/* ---------------------------------------------------------------------------
 * Subcomponents
 * -------------------------------------------------------------------------*/

function BrandChip({
  label,
  variant = "ghost",
}: {
  label: string;
  variant?: "ghost" | "accent";
}) {
  const isAccent = variant === "accent";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full border px-5 py-2.5",
        "text-sm md:text-base font-medium tracking-tight whitespace-nowrap",
        "transition-colors duration-300",
      )}
      style={{
        borderColor: isAccent ? `${PALETTE.orange}55` : `${PALETTE.warmInk}1A`,
        background: isAccent ? `${PALETTE.orange}14` : PALETTE.offwhiteHigh,
        color: isAccent ? PALETTE.warmInk : `${PALETTE.warmInk}AA`,
      }}
    >
      {isAccent && (
        <span
          aria-hidden
          className="inline-block h-1.5 w-1.5 rounded-full"
          style={{ background: PALETTE.orange }}
        />
      )}
      {label}
    </span>
  );
}

function MetricCard({ metric, index }: { metric: Metric; index: number }) {
  return (
    <MagicCard
      className="rounded-2xl"
      gradientSize={260}
      gradientColor={PALETTE.orange}
      gradientOpacity={metric.accent ? 0.2 : 0.14}
      gradientFrom={PALETTE.orange}
      gradientTo={PALETTE.orangeLight}
    >
      <article
        className="group relative flex h-full flex-col gap-5 rounded-2xl p-7 md:p-8 overflow-hidden border"
        style={{
          background: metric.accent ? PALETTE.offwhitePeach : PALETTE.offwhiteHigh,
          borderColor: metric.accent ? `${PALETTE.orange}33` : `${PALETTE.warmInk}10`,
          minHeight: 220,
        }}
      >
        {metric.accent && (
          <BorderBeam
            size={220}
            duration={13}
            colorFrom={PALETTE.orange}
            colorTo={PALETTE.orangeLight}
          />
        )}

        <header className="flex items-start justify-between">
          <span
            className="font-mono text-[11px] tracking-[0.22em] uppercase"
            style={{ color: metric.accent ? PALETTE.orange : `${PALETTE.warmInk}66` }}
          >
            {(index + 1).toString().padStart(2, "0")}
          </span>
          <span
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border transition-transform duration-500 group-hover:rotate-45"
            style={{
              borderColor: `${PALETTE.warmInk}14`,
              background: PALETTE.offwhiteHigh,
              color: `${PALETTE.warmInk}66`,
            }}
          >
            <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
          </span>
        </header>

        <div className="mt-auto">
          <div
            className="font-semibold tracking-tight leading-none text-[clamp(2.5rem,4vw,3.5rem)] tabular-nums"
            style={{ color: PALETTE.warmInk }}
          >
            {metric.prefix}
            <NumberTicker
              value={metric.value}
              className="!text-[inherit] !tracking-[inherit]"
            />
            {metric.suffix}
          </div>
          <p
            className="mt-3 text-sm font-medium uppercase tracking-[0.16em]"
            style={{ color: metric.accent ? PALETTE.orange : `${PALETTE.warmInk}80` }}
          >
            {metric.label}
          </p>
          <p
            className="mt-3 max-w-xs text-sm leading-relaxed"
            style={{ color: `${PALETTE.warmInk}99` }}
          >
            {metric.body}
          </p>
        </div>
      </article>
    </MagicCard>
  );
}

function EdgeFade({ side }: { side: "left" | "right" }) {
  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-y-0 w-24 md:w-40",
        side === "left" ? "left-0" : "right-0",
      )}
      style={{
        background: `linear-gradient(to ${side === "left" ? "right" : "left"}, ${PALETTE.offwhiteBase}, transparent)`,
      }}
    />
  );
}
