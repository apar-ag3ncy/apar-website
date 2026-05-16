/**
 * components/sections/Hero.tsx
 *
 * Landing hero — the entrance to the entire site.
 *
 * Composition:
 *   - <FlowingLines> WebGL background (dynamic, ssr:false)
 *   - <TextAnimation> headline anchored bottom-left
 *   - Supporting body copy
 *   - Primary CTA
 *   - Scroll cue
 *
 * Per DESIGN_SYSTEM.md §8: headline is anchored bottom-left, never centered.
 * Hero text never spans more than 8 of 12 columns at desktop.
 */

"use client";

import dynamic from "next/dynamic";

import { TextAnimation } from "@/components/animations/TextAnimation";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";

// FlowingLines must be loaded via next/dynamic({ ssr: false }) inside a
// Client Component (Next.js 16 restriction).
const FlowingLines = dynamic(
  () => import("@/components/animations/FlowingLines").then((m) => m.FlowingLines),
  { ssr: false },
);

export interface HeroProps {
  /** Optional small label rendered above the headline. */
  eyebrow?: string;
  /**
   * Headline text. Use `\n` to force line breaks for the masked-line reveal.
   * Default copy is provided so the component is usable out of the box.
   */
  headline?: string;
  /**
   * Words in the headline to highlight in brand orange. Matched
   * case-insensitively, whole-word.
   */
  accentWords?: string[];
  /** Body copy below the headline. */
  body?: string;
  /** Primary call-to-action. */
  cta?: { label: string; href: string };
  /** When `false`, no WebGL is rendered. */
  visual?: boolean;
}

/**
 * @example
 *   <Hero
 *     eyebrow="An Apar studio"
 *     headline={"Bold Ideas,\nBrought to Life."}
 *     accentWords={["Ideas"]}
 *     body="A creative studio designing brands, products, and experiences with intention."
 *     cta={{ label: "View our work", href: "/projects" }}
 *   />
 */
export function Hero({
  eyebrow,
  headline = "Bold Ideas,\nBrought to Life.",
  accentWords = ["Ideas"],
  body = "A creative studio designing brands, products, and experiences with intention.",
  cta = { label: "View our work", href: "/projects" },
  visual = true,
}: HeroProps) {
  return (
    <section
      className="relative w-full overflow-hidden bg-white"
      // Approx viewport height with a hairline of breathing room above the next section.
      style={{ minHeight: "100svh" }}
      aria-label="Hero"
    >
      {/* WebGL background */}
      {visual && (
        <div className="absolute inset-0 pointer-events-none" aria-hidden>
          <FlowingLines color="#FF6B35" />
        </div>
      )}

      {/* Content anchored bottom-left, per DESIGN_SYSTEM §8 */}
      <Container size="7xl" className="relative h-[100svh] flex flex-col justify-end pb-16 md:pb-24">
        <div className="max-w-[min(80vw,72rem)]">
          {eyebrow && (
            <p className="mb-6 text-xs uppercase tracking-[0.1em] text-neutral-500">
              {eyebrow}
            </p>
          )}

          <TextAnimation
            as="h1"
            text={headline}
            granularity="line"
            duration="hero"
            accentWords={accentWords}
            // clamp(52px, 9vw, 128px) — matches DESIGN_SYSTEM hero spec
            className="font-semibold tracking-[-0.025em] leading-[0.98] text-[clamp(3.25rem,9vw,8rem)] text-[#0A0A0B]"
          />

          {body && (
            <p className="mt-8 max-w-[44ch] text-lg md:text-xl leading-relaxed text-[#2A2A2D]">
              {body}
            </p>
          )}

          {cta && (
            <div className="mt-10">
              <Button variant="primary" size="lg" href={cta.href}>
                {cta.label}
              </Button>
            </div>
          )}
        </div>

        {/* Scroll cue — bottom-right */}
        <div
          aria-hidden
          className="absolute right-5 sm:right-8 md:right-12 lg:right-16 xl:right-24 bottom-8 hidden md:flex flex-col items-center gap-3 text-neutral-500"
        >
          <span className="text-[10px] uppercase tracking-[0.16em]">Scroll</span>
          <span className="block w-px h-8 bg-current animate-[scroll-cue_1800ms_ease-in-out_infinite]" />
        </div>
      </Container>

      {/* Inline keyframes so the component is self-contained without globals.css edits. */}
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
