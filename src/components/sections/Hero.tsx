/**
 * components/sections/Hero.tsx
 *
 * Landing hero — rebuilt with shadcn + Magic UI primitives.
 *
 * Composition:
 *   - <AnimatedGridPattern> animated SVG grid background
 *   - <BlurFade> staggered reveals for eyebrow, headline, body, CTA
 *   - <AuroraText> for accent words in the headline
 *   - <BorderBeam> on the primary CTA card
 *
 * The component preserves the original prop API so page.tsx is unchanged.
 */

"use client";

import Link from "next/link";

import { Magnetic } from "@/components/cursor/Magnetic";
import { WordReveal } from "@/components/animations/WordReveal";
import { HeroBlob } from "@/components/sections/HeroBlob";
import { SplineScene } from "@/components/spline/SplineScene";
import { AnimatedGridPattern } from "@/components/magicui/animated-grid-pattern";
import { BlurFade } from "@/components/magicui/blur-fade";
import { BorderBeam } from "@/components/magicui/border-beam";
import { Container } from "@/components/ui/Container";
import { cn } from "@/lib/utils";

/**
 * Public Spline community scene. Swap with your own scene URL by exporting
 * from Spline → "Code Export" → React → copy the `scene` URL. Anything ending
 * in `/scene.splinecode` works. The procedural HeroBlob below is the
 * load-failure fallback, so it's safe to point this at any URL.
 */
const HERO_SPLINE_SCENE = "https://prod.spline.design/KFonZGtsoUXP-qx7/scene.splinecode";

export interface HeroProps {
  eyebrow?: string;
  headline?: string;
  accentWords?: string[];
  body?: string;
  cta?: { label: string; href: string };
  /** Kept for backwards compatibility — visual is always on in the redesign. */
  visual?: boolean;
}

export function Hero({
  eyebrow,
  headline = "Bold Ideas,\nBrought to Life.",
  accentWords = ["Ideas"],
  body = "A creative studio designing brands, products, and experiences with intention.",
  cta = { label: "View our work", href: "/projects" },
}: HeroProps) {
  return (
    <section
      className="relative w-full overflow-hidden bg-white"
      style={{ minHeight: "100svh" }}
      aria-label="Hero"
    >
      {/* Animated grid background — gives the bolder, more animated feel */}
      <AnimatedGridPattern
        numSquares={36}
        maxOpacity={0.18}
        duration={3.2}
        repeatDelay={0.6}
        className={cn(
          "[mask-image:radial-gradient(900px_circle_at_center,white,transparent)]",
          "skew-y-[-6deg] inset-x-0 inset-y-[-30%] h-[160%]",
          "fill-[#FF6B35]/25 stroke-[#0A0A0B]/10",
        )}
      />

      {/* Soft orange glow anchored bottom-left, hints at the brand color without dominating */}
      <div
        aria-hidden
        className="pointer-events-none absolute bottom-[-20%] left-[-10%] h-[60%] w-[60%] rounded-full bg-[#FF6B35]/15 blur-3xl"
      />

      {/* Spline 3D scene — sits top-right, partially behind the headline.
          HeroBlob is the load-failure / reduced-motion fallback. */}
      <div className="absolute top-[4%] right-[-6%] md:right-[-2%] h-[60svh] md:h-[82svh] aspect-square">
        <SplineScene
          scene={HERO_SPLINE_SCENE}
          className="h-full w-full"
          interactive
          fallback={
            <HeroBlob className="pointer-events-none absolute inset-0 opacity-90 mix-blend-multiply" />
          }
          errorFallback={
            <HeroBlob className="pointer-events-none absolute inset-0 opacity-90 mix-blend-multiply" />
          }
        />
      </div>

      {/* Content anchored bottom-left per design system §8 */}
      <Container size="7xl" className="relative h-[100svh] flex flex-col justify-end pb-16 md:pb-24">
        <div className="max-w-[min(80vw,72rem)]">
          {eyebrow && (
            <BlurFade delay={0.0}>
              <p className="mb-6 text-xs uppercase tracking-[0.18em] text-neutral-500">
                {eyebrow}
              </p>
            </BlurFade>
          )}

          <WordReveal
            text={headline}
            accentWords={accentWords}
            as="h1"
            trigger="mount"
            delay={0.15}
            stagger={0.07}
            durationMs={1100}
            className="font-semibold tracking-[-0.025em] leading-[0.98] text-[clamp(3.25rem,9vw,8rem)] text-[#0A0A0B]"
          />

          {body && (
            <BlurFade delay={0.35}>
              <p className="mt-8 max-w-[44ch] text-lg md:text-xl leading-relaxed text-[#2A2A2D]">
                {body}
              </p>
            </BlurFade>
          )}

          {cta && (
            <BlurFade delay={0.5}>
              <div className="mt-10">
                <Magnetic strength={22} radius={100}>
                  <Link
                    href={cta.href}
                    data-cursor-label="Go"
                    className={cn(
                      "relative inline-flex items-center gap-3 overflow-hidden rounded-full",
                      "bg-[#0A0A0B] px-8 py-5 text-base font-medium text-white",
                      "transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
                      "hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B35] focus-visible:ring-offset-2",
                    )}
                  >
                    <span className="relative z-10">{cta.label}</span>
                    <span aria-hidden className="relative z-10 transition-transform duration-300 group-hover:translate-x-1">→</span>
                    <BorderBeam size={120} duration={9} colorFrom="#FF6B35" colorTo="#FFB088" />
                  </Link>
                </Magnetic>
              </div>
            </BlurFade>
          )}
        </div>

        {/* Scroll cue */}
        <BlurFade delay={0.8}>
          <div
            aria-hidden
            className="absolute right-5 sm:right-8 md:right-12 lg:right-16 xl:right-24 bottom-8 hidden md:flex flex-col items-center gap-3 text-neutral-500"
          >
            <span className="text-[10px] uppercase tracking-[0.16em]">Scroll</span>
            <span className="block w-px h-8 bg-current animate-[scroll-cue_1800ms_ease-in-out_infinite]" />
          </div>
        </BlurFade>
      </Container>

      <style jsx>{`
        @keyframes scroll-cue {
          0%   { transform: scaleY(0); transform-origin: top; }
          45%  { transform: scaleY(1); transform-origin: top; }
          55%  { transform: scaleY(1); transform-origin: bottom; }
          100% { transform: scaleY(0); transform-origin: bottom; }
        }
      `}</style>
    </section>
  );
}
