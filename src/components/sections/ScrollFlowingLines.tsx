/**
 * components/sections/ScrollFlowingLines.tsx
 *
 * Pinned interlude. A single thick orange ribbon flows across the section,
 * driven by the user's scroll wheel via GSAP ScrollTrigger.
 *
 * What's happening per frame while pinned:
 *   1. The ribbon's `d` attribute is interpolated between a flat baseline and
 *      a deeply curved sinuous shape. The interpolation is non-linear so the
 *      ribbon "snaps" through the middle of the gesture.
 *   2. The ribbon's `stroke-dashoffset` is scrubbed from full length → 0 so
 *      it appears to be drawn as the user scrolls.
 *   3. A subtle Y parallax on the headline keeps it anchored but alive.
 *
 * Visual treatment:
 *   - Thick stroke (18px) with a linear gradient along its length
 *   - Soft 42px-stroke blurred underlay for the glow halo
 *   - Round linecap so the ends feel like ribbon, not chopped wire
 *
 * Honors `prefers-reduced-motion` by rendering the final frame statically.
 */

"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { prefersReducedMotion } from "@/lib/animations";
import { Container } from "@/components/ui/Container";
import { cn } from "@/lib/utils";

export interface ScrollFlowingLinesProps {
  eyebrow?: string;
  heading?: string;
  body?: string;
  /** Pin duration as a viewport-height multiple. Default 1.6. */
  pinMultiplier?: number;
  id?: string;
}

/**
 * One ribbon, two keyframes. Both share the same command structure
 * (M + C + S) so the numeric tokens line up for `lerpD`.
 */
const RIBBON = {
  from:
    "M -160 760 C 200 760, 420 760, 800 760 S 1280 760, 1760 760",
  to:
    "M -160 640 C 280 220, 520 940, 800 380 S 1320 100, 1760 540",
};

function lerpD(from: string, to: string, t: number): string {
  const fromNums = from.match(/-?\d+\.?\d*/g) ?? [];
  const toNums = to.match(/-?\d+\.?\d*/g) ?? [];
  let i = 0;
  return from.replace(/-?\d+\.?\d*/g, () => {
    const a = parseFloat(fromNums[i] ?? "0");
    const b = parseFloat(toNums[i] ?? "0");
    i++;
    return (a + (b - a) * t).toFixed(2);
  });
}

export function ScrollFlowingLines({
  eyebrow = "Process",
  heading = "We don't just\nship pixels.",
  body = "Every project is a single accountable team — strategy, design, and engineering in the same room from kickoff to launch.",
  pinMultiplier = 1.6,
  id = "scroll-lines",
}: ScrollFlowingLinesProps) {
  const triggerRef = useRef<HTMLDivElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const ribbonRef = useRef<SVGPathElement>(null);
  const ribbonGlowRef = useRef<SVGPathElement>(null);
  const headlineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!triggerRef.current || !stickyRef.current) return;

    gsap.registerPlugin(ScrollTrigger);
    const reduced = prefersReducedMotion();
    const ribbon = ribbonRef.current;
    const glow = ribbonGlowRef.current;
    if (!ribbon || !glow) return;

    ribbon.setAttribute("d", RIBBON.to);
    const length = ribbon.getTotalLength() || 4000;
    ribbon.setAttribute("d", RIBBON.from);

    gsap.set([ribbon, glow], {
      strokeDasharray: length,
      strokeDashoffset: length,
    });

    if (reduced) {
      [ribbon, glow].forEach((p) => {
        p.setAttribute("d", RIBBON.to);
        gsap.set(p, { strokeDashoffset: 0 });
      });
      return;
    }

    const trigger = ScrollTrigger.create({
      trigger: triggerRef.current,
      start: "top top",
      end: () => `+=${window.innerHeight * pinMultiplier}`,
      pin: stickyRef.current,
      scrub: 1.2,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        const p = self.progress;
        const draw = 1 - Math.pow(1 - p, 1.7);
        gsap.set([ribbon, glow], {
          strokeDashoffset: length * (1 - draw),
        });
        const morph = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        const d = lerpD(RIBBON.from, RIBBON.to, morph);
        ribbon.setAttribute("d", d);
        glow.setAttribute("d", d);
        if (headlineRef.current) {
          headlineRef.current.style.transform = `translate3d(0, ${(0.5 - p) * 24}px, 0)`;
        }
      },
    });

    return () => {
      trigger.kill();
    };
  }, [pinMultiplier]);

  return (
    <section
      id={id}
      ref={triggerRef}
      className="relative bg-[#FAF7F2] text-[#1A0F08]"
      style={{ height: `${100 + pinMultiplier * 100}vh` }}
    >
      <div ref={stickyRef} className="relative h-screen w-full overflow-hidden">
        <svg
          aria-hidden
          viewBox="0 0 1600 900"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 h-full w-full"
        >
          <defs>
            <linearGradient id="sfl-ribbon-grad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#FFB088" />
              <stop offset="35%" stopColor="#FF6B35" />
              <stop offset="70%" stopColor="#E5572A" />
              <stop offset="100%" stopColor="#FF8A5C" />
            </linearGradient>
            <filter id="sfl-ribbon-glow" x="-10%" y="-30%" width="120%" height="160%">
              <feGaussianBlur in="SourceGraphic" stdDeviation="10" />
            </filter>
            <filter id="sfl-ribbon-shadow" x="-5%" y="-15%" width="110%" height="130%">
              <feGaussianBlur in="SourceAlpha" stdDeviation="2.5" />
              <feOffset dx="0" dy="3" result="offsetblur" />
              <feComponentTransfer>
                <feFuncA type="linear" slope="0.25" />
              </feComponentTransfer>
              <feMerge>
                <feMergeNode />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <path
            ref={ribbonGlowRef}
            d={RIBBON.from}
            fill="none"
            stroke="#FF6B35"
            strokeWidth={42}
            strokeLinecap="round"
            opacity={0.35}
            filter="url(#sfl-ribbon-glow)"
          />
          <path
            ref={ribbonRef}
            d={RIBBON.from}
            fill="none"
            stroke="url(#sfl-ribbon-grad)"
            strokeWidth={18}
            strokeLinecap="round"
            filter="url(#sfl-ribbon-shadow)"
          />
        </svg>

        <div className="relative z-10 h-full flex flex-col justify-center">
          <Container size="7xl">
            <div className="flex items-center gap-3 text-[10px] uppercase tracking-[0.22em] text-[#1A0F08]/55">
              <span className="inline-block h-px w-8 bg-[#FF6B35]" />
              <span>{eyebrow}</span>
            </div>

            <div
              ref={headlineRef}
              className={cn(
                "mt-8 will-change-transform",
                "font-semibold tracking-[-0.03em] leading-[0.94]",
                "text-[clamp(2.75rem,7vw,6.5rem)] text-[#1A0F08]",
                "whitespace-pre-line",
              )}
            >
              {heading}
            </div>

            <p className="mt-8 max-w-[52ch] text-lg md:text-xl leading-relaxed text-[#1A0F08]/75">
              {body}
            </p>
          </Container>
        </div>
      </div>
    </section>
  );
}
