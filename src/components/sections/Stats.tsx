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

export function Stats({
  eyebrow = "By the numbers",
  heading = "Small studio,\nsharp output.",
  stats = DEFAULT_STATS,
  capabilities = DEFAULT_CAPS,
  theme = "dark",
}: StatsProps) {
  const isDark = theme === "dark";
  return (
    <section
      id="stats"
      className={cn(
        "relative overflow-hidden py-24 md:py-32",
        isDark ? "bg-[#0A0A0B] text-white" : "bg-white text-[#0A0A0B]",
      )}
      aria-labelledby="stats-heading"
    >
      <Container size="7xl">
        <div className="md:grid md:grid-cols-12 md:gap-8 mb-16 md:mb-20 items-end">
          <div className="md:col-span-5">
            <p className={cn("text-xs uppercase tracking-[0.18em]", isDark ? "text-neutral-400" : "text-neutral-500")}>
              {eyebrow}
            </p>
          </div>
          <div className="md:col-span-7 mt-4 md:mt-0">
            <WordReveal
              text={heading}
              as="h2"
              id="stats-heading"
              delay={0.05}
              stagger={0.05}
              className={cn(
                "font-semibold tracking-[-0.01em] leading-[1.05] text-[clamp(2.25rem,5vw,3.5rem)]",
                isDark ? "text-white" : "text-[#0A0A0B]",
              )}
            />
          </div>
        </div>

        {/* Counters */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-y-12 gap-x-8 mb-16 md:mb-24">
          {stats.map((s) => (
            <StatCell key={s.label} stat={s} dark={isDark} />
          ))}
        </div>
      </Container>

      {/* Capability marquee — bleeds full-width */}
      <div className="relative overflow-hidden">
        <Marquee
          repeat={3}
          className={cn(
            "[--duration:60s] [--gap:2rem] py-2",
            isDark ? "text-white" : "text-[#0A0A0B]",
          )}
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
          className={cn(
            "pointer-events-none absolute inset-y-0 left-0 w-32 md:w-48",
            isDark ? "bg-gradient-to-r from-[#0A0A0B] to-transparent" : "bg-gradient-to-r from-white to-transparent",
          )}
        />
        <div
          aria-hidden
          className={cn(
            "pointer-events-none absolute inset-y-0 right-0 w-32 md:w-48",
            isDark ? "bg-gradient-to-l from-[#0A0A0B] to-transparent" : "bg-gradient-to-l from-white to-transparent",
          )}
        />
      </div>
    </section>
  );
}

function StatCell({ stat, dark }: { stat: StatItem; dark: boolean }) {
  return (
    <div className="flex flex-col gap-3">
      <div className={cn("font-semibold tracking-tight text-5xl md:text-7xl", dark ? "text-white" : "text-[#0A0A0B]")}>
        <NumberTicker value={stat.value} className={cn(dark ? "text-white" : "text-[#0A0A0B]")} />
        {stat.suffix && <span className="text-[#FF6B35]">{stat.suffix}</span>}
      </div>
      <p className={cn("text-sm uppercase tracking-[0.12em]", dark ? "text-neutral-400" : "text-neutral-500")}>
        {stat.label}
      </p>
    </div>
  );
}
