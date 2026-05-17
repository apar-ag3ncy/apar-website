/**
 * components/sections/Stats.tsx
 *
 * Stats counter strip + capabilities marquee. Sits between Services and
 * ProjectsPreview as a high-contrast moment that switches the page rhythm.
 *
 * Counters use the existing <NumberTicker> (spring-driven, triggers on view).
 * The marquee uses Magic UI's <Marquee> with edge fades for the soft falloff.
 */

"use client";

import { WordReveal } from "@/components/animations/WordReveal";
import { Marquee } from "@/components/magicui/marquee";
import { NumberTicker } from "@/components/magicui/number-ticker";
import { Container } from "@/components/ui/Container";
import { cn } from "@/lib/utils";

export interface StatItem {
  label: string;
  value: number;
  suffix?: string;
}

export interface StatsProps {
  eyebrow?: string;
  heading?: string;
  stats?: StatItem[];
  capabilities?: string[];
  /** @deprecated The palette is now fixed (warm off-white) for site-wide consistency. */
  theme?: "light" | "dark";
}

const DEFAULT_STATS: StatItem[] = [
  { label: "Projects shipped", value: 84, suffix: "+" },
  { label: "Average NPS", value: 72 },
  { label: "Founding clients still with us", value: 12 },
  { label: "Countries served", value: 18 },
];

const DEFAULT_CAPS = [
  "Brand Strategy",
  "Identity",
  "Naming",
  "Motion",
  "Editorial",
  "Web Design",
  "Web Engineering",
  "Design Systems",
  "AI Interfaces",
  "Prompt Engineering",
  "Eval Pipelines",
  "Performance",
  "Campaigns",
  "Content",
  "Photography",
  "Type Design",
];

const PALETTE = {
  orange: "#FF6B35",
  orangeMid: "#FF8E5C",
  orangeLight: "#FFB088",
  offwhiteBase: "#FAF7F2",
  offwhiteHigh: "#FFFCF8",
  warmInk: "#1A0F08",
} as const;

export function Stats({
  eyebrow = "By the numbers",
  heading = "Small studio,\nsharp output.",
  stats = DEFAULT_STATS,
  capabilities = DEFAULT_CAPS,
}: StatsProps) {
  // Highlight the headline stat (the one with the largest value) — the orange
  // accent treatment is reserved for one focal point so it lands.
  const featureIndex = stats.reduce(
    (best, s, i, arr) => (s.value > arr[best].value ? i : best),
    0,
  );

  return (
    <section
      id="stats"
      className="relative overflow-hidden pt-14 md:pt-20 lg:pt-24 pb-12 md:pb-16"
      style={{ background: PALETTE.offwhiteBase, color: PALETTE.warmInk }}
      aria-labelledby="stats-heading"
    >
      {/* Ambient orange warm — bridges the Services bento orb that lives
          at the bottom-left of the previous section. */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-32 -right-24 h-[34rem] w-[34rem] rounded-full blur-3xl opacity-50"
        style={{
          background: `radial-gradient(circle, ${PALETTE.orange}22 0%, ${PALETTE.orange}00 60%)`,
        }}
      />
      {/* Hairline at section start — orange-tinted, picks the eye up after
          Services unpins. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-px"
        style={{
          background: `linear-gradient(to right, transparent, ${PALETTE.orange}55 30%, ${PALETTE.orange}55 70%, transparent)`,
        }}
      />

      <Container size="7xl">
        {/* Section index marker — mirrors the numbering used inside Services. */}
        <div className="mb-6 md:mb-8 flex items-center gap-3">
          <span
            className="font-mono text-[11px] tracking-[0.25em]"
            style={{ color: PALETTE.orange }}
          >
            03
          </span>
          <span
            aria-hidden
            className="h-px w-12"
            style={{ background: `linear-gradient(to right, ${PALETTE.orange}, transparent)` }}
          />
          <span
            className="font-mono text-[11px] uppercase tracking-[0.25em]"
            style={{ color: `${PALETTE.warmInk}55` }}
          >
            Numbers / impact
          </span>
        </div>

        <div className="md:grid md:grid-cols-12 md:gap-8 mb-12 md:mb-16 items-end">
          <div className="md:col-span-5">
            <p
              className="text-xs uppercase tracking-[0.22em]"
              style={{ color: `${PALETTE.warmInk}80` }}
            >
              {eyebrow}
            </p>
            <span
              aria-hidden
              className="mt-3 block h-px w-16"
              style={{ background: `linear-gradient(to right, ${PALETTE.orange}, transparent)` }}
            />
          </div>
          <div className="md:col-span-7 mt-4 md:mt-0">
            <WordReveal
              text={heading}
              as="h2"
              id="stats-heading"
              delay={0.05}
              stagger={0.05}
              className="font-semibold tracking-[-0.01em] leading-[1.05] text-[clamp(2rem,4.4vw,3.25rem)]"
              style={{ color: PALETTE.warmInk }}
            />
          </div>
        </div>

        {/* Counters */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-y-10 gap-x-8 mb-12 md:mb-14">
          {stats.map((s, i) => (
            <StatCell key={s.label} stat={s} featured={i === featureIndex} />
          ))}
        </div>

        {/* Soft orange divider before the marquee */}
        <div
          aria-hidden
          className="mx-auto mb-10 md:mb-12 h-px max-w-[640px]"
          style={{
            background: `linear-gradient(to right, transparent, ${PALETTE.orange}44, transparent)`,
          }}
        />
      </Container>

      {/* Capability marquee — bleeds full-width */}
      <div className="relative overflow-hidden">
        <Marquee
          repeat={3}
          className="[--duration:60s] [--gap:2rem] py-2"
          style={{ color: PALETTE.warmInk }}
        >
          {capabilities.map((cap) => (
            <span
              key={cap}
              className={cn(
                "inline-flex items-center gap-4 text-3xl md:text-5xl lg:text-6xl font-semibold tracking-tight",
                "before:content-['*'] before:text-[#FF6B35] before:mr-4 before:text-2xl md:before:text-3xl",
              )}
            >
              {cap}
            </span>
          ))}
        </Marquee>
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 left-0 w-32 md:w-48"
          style={{ background: `linear-gradient(to right, ${PALETTE.offwhiteBase}, transparent)` }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 right-0 w-32 md:w-48"
          style={{ background: `linear-gradient(to left, ${PALETTE.offwhiteBase}, transparent)` }}
        />
      </div>
    </section>
  );
}

function StatCell({ stat, featured = false }: { stat: StatItem; featured?: boolean }) {
  return (
    <div className="relative flex flex-col gap-3">
      {featured && (
        <span
          aria-hidden
          className="absolute -top-3 left-0 h-px w-10"
          style={{ background: PALETTE.orange }}
        />
      )}
      <div
        className="font-semibold tracking-tight text-5xl md:text-6xl lg:text-7xl"
        style={{ color: featured ? PALETTE.orange : PALETTE.warmInk }}
      >
        <NumberTicker
          value={stat.value}
          className={featured ? "text-[#FF6B35]" : "text-[#1A0F08]"}
        />
        {stat.suffix && (
          <span style={{ color: PALETTE.orange }}>{stat.suffix}</span>
        )}
      </div>
      <p
        className="text-sm uppercase tracking-[0.14em]"
        style={{ color: featured ? `${PALETTE.warmInk}90` : `${PALETTE.warmInk}70` }}
      >
        {stat.label}
      </p>
    </div>
  );
}
