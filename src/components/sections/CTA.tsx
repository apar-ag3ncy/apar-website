/**
 * components/sections/CTA.tsx
 *
 * Pre-footer interstitial. Light cream palette so it flows directly into the
 * cream <Footer> — the marquee strip at the bottom is the visual seam.
 *
 * Layout:
 *   - Status row    Availability pulse + section eyebrow.
 *   - Headline      Oversized word-reveal multi-line type.
 *   - Body / chips  Body + project-type chip list.
 *   - Buttons       Magnetic primary (orange) + secondary (ghost).
 *   - Ribbons       Animated flowing orange SVG curves in the background.
 *   - Marquee       Slow-scrolling tagline strip at the bottom.
 */

"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { FlowingRibbons } from "@/components/animations/FlowingRibbons";
import { Magnetic } from "@/components/cursor/Magnetic";
import { WordReveal } from "@/components/animations/WordReveal";
import { BlurFade } from "@/components/magicui/blur-fade";
import { Marquee } from "@/components/magicui/marquee";
import { Container } from "@/components/ui/Container";
import { cn } from "@/lib/utils";

export interface CTAProps {
  eyebrow?: string;
  heading: string;
  /** Reserved for backwards-compat; ignored in the new layout. */
  accentWords?: string[];
  body?: string;
  primary: { label: string; href: string };
  secondary?: { label: string; href: string };
  /** Reserved for backwards-compat; the section is always light cream now. */
  theme?: "light" | "dark";
  id?: string;
  /** Short list of project types shown as chips on the right rail. */
  projectTypes?: string[];
  /** Booking window copy. */
  availability?: string;
}

const DEFAULT_PROJECT_TYPES = [
  "Brand identity",
  "Web design",
  "Motion",
  "Art direction",
  "Product",
];

export function CTA({
  eyebrow = "Let's talk",
  heading,
  body,
  primary,
  secondary,
  id,
  projectTypes = DEFAULT_PROJECT_TYPES,
  availability = "Booking Q3 — Q4 2026",
}: CTAProps) {
  const lines = heading.split(/\r?\n/);

  return (
    <section
      id={id}
      className="relative isolate overflow-hidden bg-[#FAF7F2] text-[#1A0F08] pt-28 md:pt-40 pb-16 md:pb-20"
    >
      {/* Animated flowing ribbons */}
      <FlowingRibbons
        color="#FF6B35"
        strokeWidth={1.25}
        opacity={0.4}
        count={6}
        className="[mask-image:radial-gradient(1200px_circle_at_30%_60%,black,transparent_70%)]"
      />

      <Container size="7xl">
        {/* Status row */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <BlurFade delay={0}>
            <div className="flex items-center gap-3 text-xs uppercase tracking-[0.18em] text-[#1A0F08]/65">
              <span className="relative inline-flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full rounded-full bg-[#FF6B35] opacity-75 motion-safe:animate-ping" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#FF6B35]" />
              </span>
              <span>Available · {availability}</span>
            </div>
          </BlurFade>
          <BlurFade delay={0.1}>
            <p className="text-xs uppercase tracking-[0.18em] text-[#1A0F08]/55">
              {eyebrow}
            </p>
          </BlurFade>
        </div>

        {/* Headline */}
        <div className="mt-16 md:mt-24">
          <WordReveal
            text={lines.join("\n")}
            as="h2"
            delay={0.05}
            stagger={0.05}
            durationMs={1000}
            className="font-semibold tracking-[-0.03em] leading-[0.94] text-[clamp(3rem,9vw,8rem)] text-[#1A0F08]"
          />
        </div>

        {/* Body + project type chips */}
        <div className="mt-16 md:mt-20 grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-12">
          <div className="md:col-span-5">
            {body && (
              <BlurFade delay={0.2}>
                <p className="text-lg md:text-xl leading-relaxed text-[#1A0F08]/75 max-w-[42ch]">
                  {body}
                </p>
              </BlurFade>
            )}
            <BlurFade delay={0.35}>
              <div className="mt-10 flex flex-wrap items-center gap-3">
                <Magnetic strength={22} radius={100}>
                  <Link
                    href={primary.href}
                    data-cursor-label="Go"
                    className={cn(
                      "inline-flex items-center gap-3 rounded-full bg-[#1A0F08] text-[#FAF7F2]",
                      "px-7 py-4 text-base font-medium",
                      "transition-colors duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:bg-[#FF6B35]",
                      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B35] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF7F2]",
                    )}
                  >
                    <span>{primary.label}</span>
                    <span aria-hidden>→</span>
                  </Link>
                </Magnetic>
                {secondary && (
                  <Magnetic strength={14} radius={70}>
                    <Link
                      href={secondary.href}
                      className={cn(
                        "inline-flex items-center gap-2 rounded-full border border-[#1A0F08]/20 px-7 py-4 text-base font-medium",
                        "text-[#1A0F08] hover:border-[#FF6B35] hover:text-[#FF6B35]",
                        "transition-colors duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
                        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B35] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF7F2]",
                      )}
                    >
                      {secondary.label}
                    </Link>
                  </Magnetic>
                )}
              </div>
            </BlurFade>
          </div>

          <div className="md:col-span-6 md:col-start-7">
            <BlurFade delay={0.25}>
              <p className="text-xs uppercase tracking-[0.18em] text-[#1A0F08]/55">
                Selected services
              </p>
            </BlurFade>
            <BlurFade delay={0.35}>
              <ul className="mt-5 flex flex-wrap gap-2">
                {projectTypes.map((t) => (
                  <li key={t}>
                    <span className="inline-block rounded-full border border-[#1A0F08]/15 px-4 py-2 text-sm text-[#1A0F08]/80 transition-colors duration-300 hover:border-[#FF6B35] hover:text-[#FF6B35]">
                      {t}
                    </span>
                  </li>
                ))}
              </ul>
            </BlurFade>
          </div>
        </div>
      </Container>

      {/* Marquee strip — seam into the Footer */}
      <div className="mt-20 md:mt-24 border-y border-[#1A0F08]/15 py-6 bg-[#FAF7F2]/60 backdrop-blur-[2px]">
        <Marquee className="[--duration:35s] [--gap:3rem]" pauseOnHover>
          {[
            "Available for work",
            "Brand · Web · Motion · Product",
            "Studios in Mumbai & Bengaluru",
            "Now booking Q3 — Q4 2026",
            "Independent since 2021",
          ].map((phrase, i) => (
            <span
              key={i}
              className="inline-flex items-center gap-[3rem] text-2xl md:text-4xl font-medium tracking-[-0.02em] text-[#1A0F08]/85"
            >
              <span>{phrase}</span>
              <span aria-hidden className="text-[#FF6B35]">★</span>
            </span>
          ))}
        </Marquee>
      </div>
    </section>
  );
}

/** Live local-time clock — exported so the Footer can share the hook. */
export function useLocalTime(timeZone = "Asia/Kolkata") {
  const [time, setTime] = useState<string>("");
  useEffect(() => {
    const tick = () => {
      try {
        setTime(
          new Intl.DateTimeFormat("en-GB", {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hour12: false,
            timeZone,
          }).format(new Date()),
        );
      } catch {
        setTime(new Date().toLocaleTimeString("en-GB", { hour12: false }));
      }
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [timeZone]);
  return time;
}
