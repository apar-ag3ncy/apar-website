/**
 * components/sections/CTA.tsx
 *
 * Call-to-action section. Rebuilt with shadcn + Magic UI primitives.
 *
 * Prop signature is unchanged so page.tsx is untouched.
 */

"use client";

import Link from "next/link";

import { Magnetic } from "@/components/cursor/Magnetic";
import { WordReveal } from "@/components/animations/WordReveal";
import { AnimatedGridPattern } from "@/components/magicui/animated-grid-pattern";
import { BlurFade } from "@/components/magicui/blur-fade";
import { BorderBeam } from "@/components/magicui/border-beam";
import { Container } from "@/components/ui/Container";
import { cn } from "@/lib/utils";

export interface CTAProps {
  eyebrow?: string;
  heading: string;
  accentWords?: string[];
  body?: string;
  primary: { label: string; href: string };
  secondary?: { label: string; href: string };
  theme?: "light" | "dark";
  id?: string;
}

const themeClasses = {
  light: {
    section: "bg-white text-[#0A0A0B]",
    headline: "text-[#0A0A0B]",
    body: "text-[#2A2A2D]",
    eyebrow: "text-neutral-500",
    primaryBg: "bg-[#0A0A0B] text-white",
    secondaryBg:
      "text-[#0A0A0B] border-[#0A0A0B]/15 hover:border-[#FF6B35] hover:text-[#FF6B35]",
    gridStroke: "stroke-[#0A0A0B]/12 fill-[#FF6B35]/15",
  },
  dark: {
    section: "bg-[#0A0A0B] text-white",
    headline: "text-white",
    body: "text-neutral-300",
    eyebrow: "text-neutral-400",
    primaryBg: "bg-[#FF6B35] text-white",
    secondaryBg:
      "text-white border-white/20 hover:border-[#FF6B35] hover:text-[#FF6B35]",
    gridStroke: "stroke-white/10 fill-[#FF6B35]/20",
  },
} as const;

export function CTA({
  eyebrow,
  heading,
  accentWords,
  body,
  primary,
  secondary,
  theme = "light",
  id,
}: CTAProps) {
  const t = themeClasses[theme];

  return (
    <section
      id={id}
      className={cn("relative overflow-hidden py-24 md:py-40", t.section)}
    >
      {/* Animated grid background */}
      <AnimatedGridPattern
        numSquares={42}
        maxOpacity={theme === "dark" ? 0.35 : 0.22}
        duration={3.6}
        repeatDelay={0.7}
        className={cn(
          "[mask-image:radial-gradient(900px_circle_at_60%_50%,white,transparent)]",
          "skew-y-[-4deg] inset-x-0 inset-y-[-30%] h-[160%]",
          t.gridStroke,
        )}
      />

      {/* Brand glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute top-[-20%] right-[-10%] h-[60%] w-[60%] rounded-full bg-[#FF6B35]/15 blur-3xl"
      />

      <Container size="7xl">
        <div className="relative grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12">
          {/* Left rail — eyebrow */}
          <div className="md:col-span-4">
            {eyebrow && (
              <BlurFade>
                <p className={cn("text-xs uppercase tracking-[0.18em]", t.eyebrow)}>
                  {eyebrow}
                </p>
              </BlurFade>
            )}
          </div>

          {/* Main content */}
          <div className="md:col-span-8">
            <WordReveal
              text={heading}
              accentWords={accentWords}
              as="h2"
              delay={0.05}
              stagger={0.06}
              durationMs={1000}
              className={cn(
                "font-semibold tracking-[-0.015em] leading-[1.02] text-[clamp(2.75rem,7vw,5.5rem)]",
                t.headline,
              )}
            />

            {body && (
              <BlurFade delay={0.3}>
                <p className={cn("mt-8 max-w-[52ch] text-lg md:text-xl leading-relaxed", t.body)}>
                  {body}
                </p>
              </BlurFade>
            )}

            <BlurFade delay={0.45}>
              <div className="mt-10 flex flex-wrap items-center gap-4">
                <Magnetic strength={22} radius={100}>
                  <Link
                    href={primary.href}
                    data-cursor-label="Go"
                    className={cn(
                      "relative inline-flex items-center gap-3 overflow-hidden rounded-full",
                      "px-8 py-5 text-base font-medium",
                      "transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:scale-[1.02]",
                      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B35] focus-visible:ring-offset-2",
                      theme === "dark" && "focus-visible:ring-offset-[#0A0A0B]",
                      t.primaryBg,
                    )}
                  >
                    <span className="relative z-10">{primary.label}</span>
                    <span aria-hidden className="relative z-10">→</span>
                    <BorderBeam
                      size={140}
                      duration={9}
                      colorFrom={theme === "dark" ? "#FFFFFF" : "#FF6B35"}
                      colorTo={theme === "dark" ? "#FFB088" : "#FFB088"}
                    />
                  </Link>
                </Magnetic>
                {secondary && (
                  <Magnetic strength={14} radius={70}>
                    <Link
                      href={secondary.href}
                      className={cn(
                        "inline-flex items-center gap-2 rounded-full border px-8 py-5 text-base font-medium",
                        "transition-colors duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
                        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B35] focus-visible:ring-offset-2",
                        theme === "dark" && "focus-visible:ring-offset-[#0A0A0B]",
                        t.secondaryBg,
                      )}
                    >
                      {secondary.label}
                    </Link>
                  </Magnetic>
                )}
              </div>
            </BlurFade>
          </div>
        </div>
      </Container>
    </section>
  );
}
