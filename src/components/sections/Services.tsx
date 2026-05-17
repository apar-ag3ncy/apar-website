/**
 * components/sections/Services.tsx
 *
 * Editorial bento services section. Palette is strict: orange shades
 * (#FF6B35 / #FF8E5C / #FFB088) and off-white tones (#FAF7F2 / #FFFCF8 /
 * #FFEDDE) only. Every element animates on enter and rewinds on exit —
 * tied to viewport intersection state, not a one-shot trigger. Timings
 * are deliberately slow (1.2–1.8s) with an out-expo curve for elegance.
 */

"use client";

import { motion, useMotionTemplate, useMotionValue, useSpring } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight } from "lucide-react";
import {
  createContext,
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { AnimatedGridPattern } from "@/components/magicui/animated-grid-pattern";
import { AnimatedShinyText } from "@/components/magicui/animated-shiny-text";
import { AuroraText } from "@/components/magicui/aurora-text";
import { BlurFade } from "@/components/magicui/blur-fade";
import { BorderBeam } from "@/components/magicui/border-beam";
import { MagicCard } from "@/components/magicui/magic-card";
import { Marquee } from "@/components/magicui/marquee";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import { Container } from "@/components/ui/Container";
import { cn } from "@/lib/utils";
import type { Service, ServiceKey } from "@/types";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

/* =========================================================================
 * Motion constants — slow, elegant, out-expo
 * =======================================================================*/

const EASE_OUT = [0.16, 1, 0.3, 1] as const;
const EASE_OUT_CSS = "cubic-bezier(0.16, 1, 0.3, 1)";
const VIEWPORT_MARGIN = "-12% 0px -12% 0px";
const VIEWPORT = { once: false, margin: VIEWPORT_MARGIN } as const;

/* =========================================================================
 * Pin gating — text reveals wait until the section is pinned in the middle
 * of the viewport. Cards are also orchestrated from the same pinned phase
 * via a single GSAP master timeline.
 * =======================================================================*/

const ServicesPinContext = createContext<{ active: boolean }>({ active: false });

type CardRevealVariant = "hero" | "tall" | "compactLeft" | "compactRight";

/** Initial GSAP state per card variant. Each variant uses a different
 *  geometry trick (clip-path wipe + transform) so the four arrivals feel
 *  distinct rather than mirrored.
 */
const CARD_INITIAL: Record<CardRevealVariant, gsap.TweenVars> = {
  hero: {
    clipPath: "inset(0% 0% 100% 0%)",
    y: 96,
    rotateX: 10,
    scale: 0.94,
    opacity: 0,
  },
  tall: {
    clipPath: "inset(0% 0% 0% 100%)",
    x: 90,
    rotateY: -8,
    opacity: 0,
  },
  compactLeft: {
    clipPath: "inset(0% 100% 0% 0%)",
    x: -70,
    rotate: -2.5,
    opacity: 0,
  },
  compactRight: {
    clipPath: "inset(100% 0% 0% 0%)",
    y: -60,
    rotate: 2.5,
    opacity: 0,
  },
};

/* =========================================================================
 * Palette tokens (component-local, derived from the brand guide)
 * =======================================================================*/

const PALETTE = {
  orange: "#FF6B35",
  orangeMid: "#FF8E5C",
  orangeLight: "#FFB088",
  offwhiteBase: "#FAF7F2", // section bg
  offwhiteHigh: "#FFFCF8", // hero tile
  offwhitePeach: "#FFEDDE", // accent tile
  warmInk: "#1A0F08", // body text (warm near-black)
} as const;

/* =========================================================================
 * Public component
 * =======================================================================*/

export interface ServicesProps {
  services: Service[];
  eyebrow?: string;
  heading?: string;
  layout?: "cards" | "editorial";
}

export function Services({
  services,
  eyebrow = "What we do",
  heading = "Four services,\none discipline.",
  layout = "cards",
}: ServicesProps) {
  const sorted = [...services].sort((a, b) => a.order - b.order);
  const sectionRef = useRef<HTMLElement>(null);
  const progressBarRef = useRef<HTMLSpanElement>(null);
  const stepLabelRef = useRef<HTMLSpanElement>(null);
  const [pinActive, setPinActive] = useState(false);
  const cardCount = 4;

  // Broadcast pin state so global chrome (e.g. Navigation) can step aside.
  useEffect(() => {
    if (typeof window === "undefined") return;
    window.dispatchEvent(
      new CustomEvent("apar:section-pin", {
        detail: { id: "services", pinned: pinActive && layout === "editorial" },
      }),
    );
  }, [pinActive, layout]);

  // Pin + master timeline. Only the editorial layout uses this — the standard
  // "cards" layout (used on the about page) stays in normal flow.
  useEffect(() => {
    if (layout !== "editorial") {
      setPinActive(true); // standard layout: never gated
      return;
    }
    const section = sectionRef.current;
    if (!section) return;

    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const mm = gsap.matchMedia();

    mm.add("(min-width: 768px)", () => {
      const cardEls = Array.from(
        section.querySelectorAll<HTMLElement>("[data-bento-card]"),
      );

      // Seed initial states.
      cardEls.forEach((el) => {
        const v = (el.dataset.variant ?? "hero") as CardRevealVariant;
        gsap.set(el, {
          ...CARD_INITIAL[v],
          transformPerspective: 1400,
          transformOrigin: "50% 60%",
        });
      });

      // Reduced motion: skip the choreography but still activate the pin
      // context so text is visible immediately.
      if (reduced) {
        cardEls.forEach((el) => {
          gsap.set(el, {
            clipPath: "inset(0% 0% 0% 0%)",
            x: 0,
            y: 0,
            rotate: 0,
            rotateX: 0,
            rotateY: 0,
            scale: 1,
            opacity: 1,
          });
        });
        setPinActive(true);
        return;
      }

      const tl = gsap.timeline({
        defaults: { ease: "power3.out" },
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "+=220%",
          pin: true,
          pinSpacing: true,
          scrub: 1.6,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onEnter: () => setPinActive(true),
          onEnterBack: () => setPinActive(true),
          onLeaveBack: () => setPinActive(false),
          onLeave: () => setPinActive(false),
          onUpdate: (self) => {
            // Drive the right-rail progress bar + step counter directly,
            // bypassing React renders for buttery 60fps.
            const bar = progressBarRef.current;
            if (bar) bar.style.transform = `scaleY(${self.progress})`;
            const label = stepLabelRef.current;
            if (label) {
              const step = Math.min(
                cardCount,
                Math.max(1, Math.ceil(self.progress * cardCount)),
              );
              const text = step.toString().padStart(2, "0");
              if (label.textContent !== text) label.textContent = text;
            }
          },
        },
      });

      // Each card animates to its resolved state, then drifts a touch
      // (the "settle"). 1.0 timeline-unit gap between card kickoffs.
      cardEls.forEach((el, i) => {
        const base = i * 1.0;
        tl.to(
          el,
          {
            clipPath: "inset(0% 0% 0% 0%)",
            x: 0,
            y: 0,
            rotate: 0,
            rotateX: 0,
            rotateY: 0,
            scale: 1,
            opacity: 1,
            duration: 1.8,
          },
          base,
        );
        tl.to(
          el,
          {
            y: i === 1 ? -12 : -6,
            rotate: i === 2 ? 0.35 : i === 3 ? -0.35 : 0,
            duration: 0.9,
            ease: "none",
          },
          base + 1.6,
        );
      });

      return () => {
        tl.scrollTrigger?.kill();
        tl.kill();
      };
    });

    mm.add("(max-width: 767px)", () => {
      // Mobile: no pin, no scrub. Show cards in place, allow text reveals.
      const cardEls = Array.from(
        section.querySelectorAll<HTMLElement>("[data-bento-card]"),
      );
      cardEls.forEach((el) => {
        gsap.set(el, {
          clipPath: "inset(0% 0% 0% 0%)",
          x: 0,
          y: 0,
          rotate: 0,
          rotateX: 0,
          rotateY: 0,
          scale: 1,
          opacity: 1,
        });
      });
      setPinActive(true);
    });

    return () => mm.revert();
  }, [layout]);

  return (
    <ServicesPinContext.Provider value={{ active: pinActive }}>
    <section
      ref={sectionRef}
      id="services"
      className={cn(
        "relative overflow-hidden",
        layout === "editorial"
          ? "py-16 md:h-screen md:py-6 lg:py-8 md:flex md:flex-col md:justify-stretch"
          : "py-16 md:py-24",
      )}
      style={{ background: PALETTE.offwhiteBase, color: PALETTE.warmInk }}
      aria-labelledby="services-heading"
    >
      {layout === "editorial" && (
        <>
          <AnimatedGridPattern
            numSquares={28}
            maxOpacity={0.07}
            duration={3}
            repeatDelay={1.2}
            className={cn(
              "inset-x-0 inset-y-0 h-full",
              "fill-[#FF6B35]/40 stroke-[#FF6B35]/30",
              "[mask-image:radial-gradient(60%_50%_at_50%_50%,white,transparent)]",
            )}
          />

          {/* Right rail: scroll progress + step counter. Visible while pinned. */}
          <div
            aria-hidden
            className={cn(
              "pointer-events-none hidden md:flex flex-col items-center gap-4",
              "absolute right-5 lg:right-8 top-1/2 -translate-y-1/2 z-10",
              "transition-opacity duration-500",
              pinActive ? "opacity-100" : "opacity-0",
            )}
          >
            <span
              className="font-mono text-[10px] tracking-[0.25em]"
              style={{ color: `${PALETTE.warmInk}80` }}
            >
              <span ref={stepLabelRef}>01</span>
              <span style={{ color: `${PALETTE.warmInk}40` }}> / 0{cardCount}</span>
            </span>
            <span
              className="relative block h-40 lg:h-56 w-px overflow-hidden"
              style={{ background: `${PALETTE.warmInk}14` }}
            >
              <span
                ref={progressBarRef}
                className="absolute inset-x-0 top-0 block h-full origin-top will-change-transform"
                style={{
                  background: `linear-gradient(to bottom, ${PALETTE.orange}, ${PALETTE.orangeLight})`,
                  transform: "scaleY(0)",
                }}
              />
            </span>
            <span
              className="font-mono text-[10px] uppercase tracking-[0.25em] [writing-mode:vertical-rl] rotate-180"
              style={{ color: `${PALETTE.warmInk}55` }}
            >
              Scroll
            </span>
          </div>

          {/* Subtle ambient orb that warms the lower-left of the section.
              Only present in the editorial layout. */}
          <div
            aria-hidden
            className={cn(
              "pointer-events-none absolute -left-32 -bottom-32 h-[42rem] w-[42rem] rounded-full blur-3xl",
              "transition-opacity duration-700",
              pinActive ? "opacity-60" : "opacity-0",
            )}
            style={{
              background: `radial-gradient(circle, ${PALETTE.orange}22 0%, ${PALETTE.orange}00 60%)`,
            }}
          />
        </>
      )}

      <Container
        size="7xl"
        className={cn(
          "relative w-full",
          layout === "editorial" && "md:h-full md:flex md:flex-col md:py-0",
        )}
      >
        {/* Section header */}
        <div
          className={cn(
            "md:grid md:grid-cols-12 md:gap-8",
            layout === "editorial"
              ? "mb-6 md:mb-4 lg:mb-6 md:shrink-0"
              : "mb-16 md:mb-24",
          )}
        >
          <div className="md:col-span-5">
            <SplitChars
              text={eyebrow}
              className="text-xs uppercase tracking-[0.22em]"
              style={{ color: `${PALETTE.warmInk}99` }}
              stagger={0.02}
              delay={0}
              durationMs={900}
            />
            <RevealLine className="mt-3 max-w-[120px]" color={PALETTE.orange} delay={0} durationMs={900} />
          </div>
          <div className="md:col-span-7 mt-3 md:mt-0">
            <HeadingReveal
              text={heading}
              id="services-heading"
              className={cn(
                "font-semibold tracking-[-0.01em] leading-[1.02]",
                layout === "editorial"
                  ? "text-[clamp(1.5rem,3vw,2.4rem)]"
                  : "text-[clamp(2.25rem,5vw,3.5rem)]",
              )}
              style={{ color: PALETTE.warmInk }}
              stagger={0.03}
              delay={0}
              durationMs={900}
            />
          </div>
        </div>

        {/* Cards */}
        {layout === "editorial" ? (
          <div className="md:flex-1 md:min-h-0">
            <BentoServicesGrid services={sorted} />
          </div>
        ) : (
          <ServicesGrid services={sorted} />
        )}
      </Container>
    </section>
    </ServicesPinContext.Provider>
  );
}

/* =========================================================================
 * Editorial bento layout (home page)
 * =======================================================================*/

function BentoServicesGrid({ services }: { services: Service[] }) {
  const [hero, tall, c1, c2] = services;

  return (
    <div
      className={cn(
        "grid grid-cols-1 gap-3 md:gap-4",
        "md:h-full md:min-h-0 md:grid-cols-12 md:grid-rows-[1.6fr_1fr]",
      )}
    >
      <GsapCardReveal variant="hero" className="md:col-span-8">
        <HeroBentoCard service={hero} index={0} />
      </GsapCardReveal>

      <GsapCardReveal variant="tall" className="md:col-span-4 md:row-span-2 md:col-start-9 md:row-start-1">
        <TallBentoCard service={tall} index={1} />
      </GsapCardReveal>

      <GsapCardReveal variant="compactLeft" className="md:col-span-4 md:row-start-2">
        <CompactBentoCard service={c1} index={2} />
      </GsapCardReveal>

      <GsapCardReveal variant="compactRight" className="md:col-span-4 md:row-start-2">
        <CompactBentoCard service={c2} index={3} accentEdge />
      </GsapCardReveal>
    </div>
  );
}

/* ------------------------------ GSAP card reveal marker ------------------------------ */
/**
 * Lightweight marker. The Services-level master timeline picks up these cards
 * by `data-bento-card` and animates them within the pinned scroll range, so
 * each card's reveal is staged against scroll level rather than viewport
 * intersection.
 */
function GsapCardReveal({
  variant,
  className,
  children,
}: {
  variant: CardRevealVariant;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      data-bento-card
      data-variant={variant}
      className={cn("will-change-transform", className)}
      style={{ transformStyle: "preserve-3d" }}
    >
      {children}
    </div>
  );
}

/* ------------------------------ Hero tile ------------------------------ */

function HeroBentoCard({ service, index }: { service: Service; index: number }) {
  const numberLabel = (index + 1).toString().padStart(2, "0");
  const titleWords = service.title.split(" ");

  return (
    <Tilt className="h-full">
      <MagicCard
        className="h-full rounded-3xl"
        gradientSize={320}
        gradientColor={PALETTE.orange}
        gradientOpacity={0.18}
        gradientFrom={PALETTE.orange}
        gradientTo={PALETTE.orangeLight}
      >
        <article
          className="group relative flex h-full flex-col rounded-3xl p-5 md:p-6 lg:p-8 overflow-hidden border"
          style={{ background: PALETTE.offwhiteHigh, borderColor: `${PALETTE.orange}22` }}
        >
          <BorderBeam size={260} duration={12} colorFrom={PALETTE.orange} colorTo={PALETTE.orangeLight} />

          <AnimatedGridPattern
            numSquares={18}
            maxOpacity={0.05}
            duration={4}
            repeatDelay={1.4}
            className="fill-[#FF6B35]/50 stroke-[#FF6B35]/30 [mask-image:radial-gradient(70%_60%_at_70%_30%,white,transparent)]"
          />

          <header className="relative flex items-start justify-between">
            <div className="flex items-baseline gap-4">
              <SplitChars
                text={numberLabel}
                className="font-mono text-xs tracking-[0.2em]"
                style={{ color: PALETTE.orange }}
                stagger={0.02}
                delay={0}
                durationMs={900}
              />
              <RevealLine width="w-16" color={PALETTE.orange} delay={0} durationMs={900} />
            </div>
            <PopIn delay={0} durationMs={900}>
              <CornerArrow />
            </PopIn>
          </header>

          <div className="relative mt-4 md:mt-5 lg:mt-7">
            <h3
              className="font-semibold tracking-[-0.02em] leading-[0.98] text-[clamp(1.5rem,2.6vw,2.5rem)]"
              style={{ color: PALETTE.warmInk }}
            >
              <WordRevealInline
                text={service.title}
                stagger={0.03}
                delay={0}
                durationMs={900}
                renderWord={(word, i) =>
                  i === titleWords.length - 1 ? (
                    <AuroraText
                      colors={[PALETTE.orange, PALETTE.orangeMid, PALETTE.orangeLight, PALETTE.orange]}
                      speed={1.4}
                    >
                      {word}
                    </AuroraText>
                  ) : (
                    word
                  )
                }
              />
            </h3>

            <SplitWords
              text={service.tagline}
              as="p"
              className="mt-2 md:mt-3 max-w-md text-xs md:text-sm lg:text-base leading-relaxed"
              style={{ color: `${PALETTE.warmInk}A0` }}
              delay={0}
              stagger={0.02}
              durationMs={900}
            />
          </div>

          <SplitWords
            text={service.description}
            as="p"
            className="relative mt-2 md:mt-3 max-w-lg text-xs lg:text-sm leading-relaxed line-clamp-2 md:line-clamp-3"
            style={{ color: `${PALETTE.warmInk}80` }}
            delay={0}
            stagger={0.015}
            durationMs={900}
          />

          {service.capabilities.length > 0 && (
            <div className="relative mt-auto pt-4 md:pt-5 -mx-5 md:-mx-6 lg:-mx-8 overflow-hidden">
              <RevealOnView delay={0} durationMs={900}>
                <Marquee
                  pauseOnHover
                  repeat={3}
                  className="[--duration:28s] [--gap:0.5rem] py-0"
                >
                  {service.capabilities.map((cap) => (
                    <Pill key={cap} variant="orangeSoft">
                      {cap}
                    </Pill>
                  ))}
                </Marquee>
              </RevealOnView>
              <div
                aria-hidden
                className="pointer-events-none absolute inset-y-0 left-0 w-16"
                style={{ background: `linear-gradient(to right, ${PALETTE.offwhiteHigh}, transparent)` }}
              />
              <div
                aria-hidden
                className="pointer-events-none absolute inset-y-0 right-0 w-16"
                style={{ background: `linear-gradient(to left, ${PALETTE.offwhiteHigh}, transparent)` }}
              />
            </div>
          )}
        </article>
      </MagicCard>
    </Tilt>
  );
}

/* ------------------------------ Tall tile (orange) ------------------------------ */

function TallBentoCard({ service, index }: { service: Service; index: number }) {
  const numberLabel = (index + 1).toString().padStart(2, "0");

  return (
    <Tilt className="h-full" intensity={0.6}>
      <MagicCard
        className="h-full rounded-3xl"
        gradientSize={320}
        gradientColor={PALETTE.offwhiteHigh}
        gradientOpacity={0.25}
        gradientFrom={PALETTE.offwhiteHigh}
        gradientTo={PALETTE.orangeLight}
      >
        <article
          className="group relative flex h-full min-h-[320px] md:min-h-0 flex-col justify-between rounded-3xl p-6 md:p-8 lg:p-10 overflow-hidden border"
          style={{
            background: PALETTE.orange,
            borderColor: `${PALETTE.offwhiteHigh}22`,
            color: PALETTE.offwhiteHigh,
          }}
        >
          {/* Radial highlight */}
          <div
            aria-hidden
            className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full"
            style={{
              background: `radial-gradient(circle, ${PALETTE.offwhiteHigh}40 0%, ${PALETTE.offwhiteHigh}00 70%)`,
            }}
          />

          <AnimatedGridPattern
            numSquares={28}
            maxOpacity={0.16}
            duration={3.4}
            repeatDelay={1}
            className="fill-[#FFFCF8]/35 stroke-[#FFFCF8]/30 [mask-image:linear-gradient(to_bottom,white,transparent)]"
          />

          <header className="relative flex items-start justify-between">
            <div className="flex items-baseline gap-4">
              <SplitChars
                text={numberLabel}
                className="font-mono text-xs tracking-[0.2em]"
                style={{ color: PALETTE.offwhiteHigh }}
                stagger={0.02}
                delay={0}
                durationMs={900}
              />
              <RevealLine width="w-12" color={PALETTE.offwhiteHigh} delay={0} durationMs={900} />
            </div>
            <PopIn delay={0} durationMs={900}>
              <CornerArrow tone="onOrange" />
            </PopIn>
          </header>

          {/* Oversized vertical number watermark */}
          <RevealOnView delay={0} durationMs={900} className="relative flex-1 flex items-center justify-start min-h-0">
            <span
              aria-hidden
              className="select-none font-mono text-[clamp(6rem,14vw,12rem)] leading-none tracking-tighter"
              style={{ writingMode: "vertical-rl", color: `${PALETTE.offwhiteHigh}12` }}
            >
              {numberLabel}
            </span>
          </RevealOnView>

          <div className="relative">
            <h3 className="font-semibold tracking-[-0.015em] leading-[1.02] text-[clamp(1.75rem,3vw,2.5rem)]">
              <WordRevealInline
                text={service.title}
                stagger={0.03}
                delay={0}
                durationMs={900}
                colorStyle={{ color: PALETTE.offwhiteHigh }}
              />
            </h3>

            <SplitWords
              text={service.tagline}
              as="p"
              className="mt-2 md:mt-3 max-w-xs text-sm leading-relaxed"
              style={{ color: `${PALETTE.offwhiteHigh}B8` }}
              delay={0}
              stagger={0.02}
              durationMs={900}
            />

            {service.capabilities.length > 0 && (
              <ul className="mt-4 md:mt-5 flex flex-col gap-1">
                {service.capabilities.slice(0, 4).map((cap, i) => (
                  <RevealOnView
                    key={cap}
                    delay={i * 0.03}
                    durationMs={900}
                    direction="left"
                  >
                    <li className="flex items-center gap-3 text-sm" style={{ color: `${PALETTE.offwhiteHigh}D0` }}>
                      <motion.span
                        aria-hidden
                        initial={{ scale: 0 }}
                        whileInView={{ scale: 1 }}
                        viewport={VIEWPORT}
                        transition={{ delay: i * 0.03, duration: 0.9, ease: EASE_OUT }}
                        className="inline-block h-1.5 w-1.5 rounded-full"
                        style={{ background: PALETTE.offwhiteHigh }}
                      />
                      {cap}
                    </li>
                  </RevealOnView>
                ))}
              </ul>
            )}
          </div>
        </article>
      </MagicCard>
    </Tilt>
  );
}

/* ------------------------------ Compact tile ------------------------------ */

function CompactBentoCard({
  service,
  index,
  accentEdge = false,
}: {
  service: Service;
  index: number;
  accentEdge?: boolean;
}) {
  const numberLabel = (index + 1).toString().padStart(2, "0");

  return (
    <Tilt className="h-full" intensity={0.7}>
      <MagicCard
        className="h-full rounded-3xl"
        gradientSize={220}
        gradientColor={PALETTE.orange}
        gradientOpacity={0.18}
        gradientFrom={PALETTE.orange}
        gradientTo={PALETTE.orangeLight}
      >
        <article
          className="group relative flex h-full min-h-[220px] md:min-h-0 flex-col justify-between rounded-3xl p-6 lg:p-8 overflow-hidden border"
          style={{
            background: accentEdge ? PALETTE.offwhitePeach : PALETTE.offwhiteBase,
            borderColor: accentEdge ? `${PALETTE.orange}33` : `${PALETTE.warmInk}10`,
          }}
        >
          {accentEdge && (
            <motion.span
              aria-hidden
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={VIEWPORT}
              transition={{ delay: 0, duration: 0.9, ease: EASE_OUT }}
              className="pointer-events-none absolute inset-x-0 top-0 h-px origin-left"
              style={{
                background: `linear-gradient(to right, transparent, ${PALETTE.orange}99, transparent)`,
              }}
            />
          )}

          <header className="flex items-start justify-between">
            <div className="flex items-baseline gap-3">
              <SplitChars
                text={numberLabel}
                className="font-mono text-xs tracking-[0.2em]"
                style={{ color: `${PALETTE.warmInk}55` }}
                stagger={0.02}
                delay={0}
                durationMs={900}
              />
              <RevealLine width="w-10" color={PALETTE.orange} delay={0} durationMs={900} />
            </div>
            <PopIn delay={0} durationMs={900}>
              <CornerArrow />
            </PopIn>
          </header>

          <div className="mt-4 md:mt-5">
            <h3
              className="font-semibold tracking-[-0.015em] leading-[1.02] text-[clamp(1.35rem,2.1vw,1.85rem)]"
              style={{ color: PALETTE.warmInk }}
            >
              {accentEdge ? (
                <WordRevealInline
                  text={service.title}
                  stagger={0.03}
                  delay={0}
                  durationMs={900}
                  renderWord={(word) => (
                    <AnimatedShinyText shimmerWidth={120}>{word}</AnimatedShinyText>
                  )}
                />
              ) : (
                <WordRevealInline
                  text={service.title}
                  stagger={0.03}
                  delay={0}
                  durationMs={900}
                />
              )}
            </h3>

            <SplitWords
              text={service.tagline}
              as="p"
              className="mt-2 md:mt-3 max-w-sm text-xs md:text-sm leading-relaxed"
              style={{ color: `${PALETTE.warmInk}90` }}
              delay={0}
              stagger={0.02}
              durationMs={900}
            />
          </div>

          {service.capabilities.length > 0 && (
            <div className="mt-4 md:mt-5 flex flex-wrap gap-1.5">
              {service.capabilities.slice(0, 3).map((cap, i) => (
                <RevealOnView key={cap} delay={i * 0.03} durationMs={900}>
                  <Pill variant={accentEdge ? "orangeSoft" : "ghost"}>{cap}</Pill>
                </RevealOnView>
              ))}
            </div>
          )}
        </article>
      </MagicCard>
    </Tilt>
  );
}

/* =========================================================================
 * Animation primitives — bidirectional (rewind on rescroll)
 *
 * All primitives below key off `isInView` (live state), not `hasBeenInView`
 * (sticky), so leaving the viewport reverses the animation.
 * =======================================================================*/

interface SplitCharsProps {
  text: string;
  className?: string;
  style?: CSSProperties;
  stagger?: number;
  delay?: number;
  durationMs?: number;
}

function SplitChars({
  text,
  className,
  style,
  stagger = 0.04,
  delay = 0,
  durationMs = 850,
}: SplitCharsProps) {
  const { ref, isInView } = useScrollAnimation<HTMLSpanElement>({
    once: false,
    rootMargin: VIEWPORT_MARGIN,
  });
  const { active } = useContext(ServicesPinContext);
  const play = active && isInView;
  const chars = useMemo(() => text.split(""), [text]);
  const lastIdx = chars.length - 1;

  return (
    <span
      ref={ref}
      aria-label={text}
      className={cn("inline-flex overflow-hidden align-baseline", className)}
      style={style}
    >
      {chars.map((ch, i) => {
        const enterDelay = delay + i * stagger;
        const exitDelay = (lastIdx - i) * (stagger * 0.5);
        const d = play ? enterDelay : exitDelay;
        return (
          <span
            key={i}
            aria-hidden
            className="inline-block will-change-transform"
            style={{
              transform: play ? "translateY(0)" : "translateY(110%)",
              opacity: play ? 1 : 0,
              transition: `transform ${durationMs}ms ${EASE_OUT_CSS} ${d}s, opacity ${durationMs}ms ${EASE_OUT_CSS} ${d}s`,
              whiteSpace: ch === " " ? "pre" : undefined,
            }}
          >
            {ch}
          </span>
        );
      })}
    </span>
  );
}

interface SplitWordsProps {
  text: string;
  as?: "p" | "span" | "div";
  className?: string;
  style?: CSSProperties;
  stagger?: number;
  delay?: number;
  durationMs?: number;
}

function SplitWords({
  text,
  as: Tag = "p",
  className,
  style,
  stagger = 0.035,
  delay = 0,
  durationMs = 950,
}: SplitWordsProps) {
  const { ref, isInView } = useScrollAnimation<HTMLElement>({
    once: false,
    rootMargin: VIEWPORT_MARGIN,
  });
  const { active } = useContext(ServicesPinContext);
  const play = active && isInView;
  const tokens = useMemo(() => text.split(/(\s+)/).filter((t) => t.length > 0), [text]);
  const wordCount = tokens.filter((t) => !/^\s+$/.test(t)).length;

  let wordIdx = 0;
  return (
    <Tag
      ref={ref as React.Ref<HTMLParagraphElement>}
      aria-label={text}
      className={className}
      style={style}
    >
      {tokens.map((tok, i) => {
        const isWord = !/^\s+$/.test(tok);
        if (!isWord) return <span key={i}>{tok}</span>;
        const order = wordIdx++;
        const enterDelay = delay + order * stagger;
        const exitDelay = (wordCount - 1 - order) * (stagger * 0.4);
        const d = play ? enterDelay : exitDelay;
        return (
          <span key={i} aria-hidden className="inline-block overflow-hidden align-baseline pb-[0.05em] -mb-[0.05em]">
            <span
              className="inline-block will-change-transform"
              style={{
                transform: play ? "translateY(0)" : "translateY(105%)",
                opacity: play ? 1 : 0,
                transition: `transform ${durationMs}ms ${EASE_OUT_CSS} ${d}s, opacity ${durationMs}ms ${EASE_OUT_CSS} ${d}s`,
              }}
            >
              {tok}
            </span>
          </span>
        );
      })}
    </Tag>
  );
}

/** Word-by-word reveal that supports per-word render (for AuroraText / shimmer accents). */
interface WordRevealInlineProps {
  text: string;
  stagger?: number;
  delay?: number;
  durationMs?: number;
  renderWord?: (word: string, index: number) => ReactNode;
  colorStyle?: CSSProperties;
}

function WordRevealInline({
  text,
  stagger = 0.07,
  delay = 0,
  durationMs = 1050,
  renderWord,
  colorStyle,
}: WordRevealInlineProps) {
  const { ref, isInView } = useScrollAnimation<HTMLSpanElement>({
    once: false,
    rootMargin: VIEWPORT_MARGIN,
  });
  const { active } = useContext(ServicesPinContext);
  const play = active && isInView;
  const words = useMemo(() => text.split(" "), [text]);
  const lastIdx = words.length - 1;

  return (
    <span ref={ref} className="inline" aria-label={text} style={colorStyle}>
      {words.map((word, i) => {
        const enterDelay = delay + i * stagger;
        const exitDelay = (lastIdx - i) * (stagger * 0.4);
        const d = play ? enterDelay : exitDelay;
        const inner = renderWord ? renderWord(word, i) : word;
        return (
          <span
            key={`${word}-${i}`}
            aria-hidden
            className="inline-block overflow-hidden pb-[0.08em] -mb-[0.08em] mr-[0.22em]"
          >
            <span
              className="inline-block will-change-transform"
              style={{
                transform: play ? "translateY(0) skewY(0deg)" : "translateY(110%) skewY(3deg)",
                opacity: play ? 1 : 0,
                transition: `transform ${durationMs}ms ${EASE_OUT_CSS} ${d}s, opacity ${durationMs}ms ${EASE_OUT_CSS} ${d}s`,
              }}
            >
              {inner}
            </span>
          </span>
        );
      })}
    </span>
  );
}

/**
 * Multi-line heading reveal. Splits on `\n` into lines, each line into words.
 * Each word lives inside a per-line clipping mask. Plays forward on enter,
 * rewinds (with a tighter stagger) on exit.
 */
interface HeadingRevealProps {
  text: string;
  className?: string;
  style?: CSSProperties;
  id?: string;
  stagger?: number;
  delay?: number;
  durationMs?: number;
}

function HeadingReveal({
  text,
  className,
  style,
  id,
  stagger = 0.055,
  delay = 0,
  durationMs = 1050,
}: HeadingRevealProps) {
  const { ref, isInView } = useScrollAnimation<HTMLHeadingElement>({
    once: false,
    rootMargin: VIEWPORT_MARGIN,
  });
  const { active } = useContext(ServicesPinContext);
  const play = active && isInView;

  // Pre-tokenize so each animated word has a stable, global stagger index.
  const lines = useMemo(() => {
    let counter = 0;
    return text.split(/\r?\n/).map((line) =>
      line
        .split(/(\s+)/)
        .filter((t) => t.length > 0)
        .map((tok) => {
          const isWord = !/^\s+$/.test(tok);
          return { tok, isWord, order: isWord ? counter++ : -1 };
        }),
    );
  }, [text]);
  const totalWords =
    lines.reduce((n, l) => n + l.filter((t) => t.isWord).length, 0) || 1;

  return (
    <h2 ref={ref} id={id} aria-label={text} className={className} style={style}>
      {lines.map((tokens, li) => (
        <span
          key={li}
          aria-hidden
          className="block overflow-hidden pb-[0.1em] -mb-[0.1em]"
        >
          {tokens.map(({ tok, isWord, order }, i) => {
            if (!isWord) return <span key={i}>{tok}</span>;
            const enterDelay = delay + order * stagger;
            const exitDelay = (totalWords - 1 - order) * (stagger * 0.4);
            const d = play ? enterDelay : exitDelay;
            return (
              <span
                key={i}
                className="inline-block will-change-transform"
                style={{
                  transform: play ? "translateY(0) skewY(0deg)" : "translateY(110%) skewY(4deg)",
                  opacity: play ? 1 : 0,
                  transition: `transform ${durationMs}ms ${EASE_OUT_CSS} ${d}s, opacity ${durationMs}ms ${EASE_OUT_CSS} ${d}s`,
                }}
              >
                {tok}
              </span>
            );
          })}
        </span>
      ))}
    </h2>
  );
}

function RevealLine({
  className,
  color,
  width = "w-full",
  delay = 0,
  durationMs = 1000,
}: {
  className?: string;
  color: string;
  width?: string;
  delay?: number;
  durationMs?: number;
}) {
  return (
    <motion.span
      aria-hidden
      initial={{ scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={VIEWPORT}
      transition={{ delay, duration: durationMs / 1000, ease: EASE_OUT }}
      className={cn("block h-px origin-left", width, className)}
      style={{ background: `linear-gradient(to right, ${color}, transparent)` }}
    />
  );
}

function RevealOnView({
  children,
  delay = 0,
  className,
  direction = "up",
  durationMs = 850,
  yOffset = 18,
  blur = "6px",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  direction?: "up" | "left";
  durationMs?: number;
  yOffset?: number;
  blur?: string;
}) {
  const offset = direction === "up" ? { y: yOffset, x: 0 } : { y: 0, x: -yOffset };
  return (
    <motion.div
      initial={{ opacity: 0, ...offset, filter: `blur(${blur})` }}
      whileInView={{ opacity: 1, y: 0, x: 0, filter: "blur(0px)" }}
      exit={{ opacity: 0, ...offset, filter: `blur(${blur})` }}
      viewport={VIEWPORT}
      transition={{ delay, duration: durationMs / 1000, ease: EASE_OUT }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

function PopIn({
  children,
  delay = 0,
  durationMs = 850,
}: {
  children: ReactNode;
  delay?: number;
  durationMs?: number;
}) {
  return (
    <motion.span
      initial={{ scale: 0, rotate: -30, opacity: 0 }}
      whileInView={{ scale: 1, rotate: 0, opacity: 1 }}
      viewport={VIEWPORT}
      transition={{ delay, duration: durationMs / 1000, ease: EASE_OUT }}
      className="inline-flex"
    >
      {children}
    </motion.span>
  );
}

/* =========================================================================
 * Shared bits
 * =======================================================================*/

function Pill({
  children,
  variant = "ghost",
}: {
  children: ReactNode;
  variant?: "ghost" | "orangeSoft";
}) {
  const styles: Record<string, CSSProperties> = {
    ghost: {
      borderColor: `${PALETTE.warmInk}14`,
      background: `${PALETTE.offwhiteHigh}`,
      color: `${PALETTE.warmInk}AA`,
    },
    orangeSoft: {
      borderColor: `${PALETTE.orange}40`,
      background: `${PALETTE.orange}14`,
      color: PALETTE.warmInk,
    },
  };
  return (
    <span
      className="inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium uppercase tracking-[0.08em]"
      style={styles[variant]}
    >
      {children}
    </span>
  );
}

function CornerArrow({ tone = "light" }: { tone?: "light" | "onOrange" }) {
  const palette =
    tone === "onOrange"
      ? {
          borderColor: `${PALETTE.offwhiteHigh}28`,
          background: `${PALETTE.offwhiteHigh}10`,
          color: `${PALETTE.offwhiteHigh}D0`,
        }
      : {
          borderColor: `${PALETTE.warmInk}14`,
          background: PALETTE.offwhiteHigh,
          color: `${PALETTE.warmInk}66`,
        };
  return (
    <span
      className={cn(
        "inline-flex h-9 w-9 items-center justify-center rounded-full border transition-all duration-500",
        "group-hover:rotate-45 group-hover:scale-110",
      )}
      style={palette}
    >
      <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
    </span>
  );
}

/* Magnetic tilt wrapper — tracks cursor and tilts the card slightly */
function Tilt({
  children,
  className,
  intensity = 0.5,
}: {
  children: ReactNode;
  className?: string;
  intensity?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);
  const springX = useSpring(rotateX, { stiffness: 140, damping: 16, mass: 0.5 });
  const springY = useSpring(rotateY, { stiffness: 140, damping: 16, mass: 0.5 });

  const transform = useMotionTemplate`perspective(1000px) rotateX(${springX}deg) rotateY(${springY}deg)`;

  const onMove = useCallback(
    (e: MouseEvent<HTMLDivElement>) => {
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      rotateY.set(x * 6 * intensity);
      rotateX.set(-y * 6 * intensity);
    },
    [intensity, rotateX, rotateY],
  );

  const onLeave = useCallback(() => {
    rotateX.set(0);
    rotateY.set(0);
  }, [rotateX, rotateY]);

  return (
    <motion.div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      style={{ transform, transformStyle: "preserve-3d" }}
      className={cn("will-change-transform", className)}
    >
      {children}
    </motion.div>
  );
}

/* =========================================================================
 * Standard 2-col grid (used by "cards" layout, preserved API)
 * =======================================================================*/

function ServicesGrid({ services }: { services: Service[] }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-12">
      {services.map((s, i) => (
        <BlurFade key={s.key} delay={0.05 * i} yOffset={24}>
          <ServiceCard service={s} index={i} accent={i === 0} />
        </BlurFade>
      ))}
    </div>
  );
}

function ServiceCard({
  service,
  index,
  accent,
}: {
  service: Service;
  index: number;
  accent: boolean;
}) {
  const numberLabel = (index + 1).toString().padStart(2, "0");

  return (
    <MagicCard className="rounded-2xl p-px">
      <article
        className="relative rounded-2xl p-8 md:p-10 overflow-hidden border"
        style={{ background: PALETTE.offwhiteHigh, borderColor: `${PALETTE.warmInk}14` }}
      >
        {accent && <BorderBeam size={220} duration={14} colorFrom={PALETTE.orange} colorTo={PALETTE.orangeLight} />}

        <div className="flex items-baseline gap-6 mb-6">
          <SplitChars
            text={numberLabel}
            className="font-mono text-sm tracking-wide"
            style={{ color: `${PALETTE.warmInk}66` }}
          />
          <RevealLine width="flex-1" color={PALETTE.orange} delay={0.1} />
        </div>

        <h3
          className="text-3xl md:text-4xl font-semibold tracking-tight mb-3"
          style={{ color: PALETTE.warmInk }}
        >
          <WordRevealInline text={service.title} stagger={0.06} delay={0.15} />
        </h3>
        <SplitWords
          text={service.tagline}
          className="text-base md:text-lg leading-relaxed max-w-md"
          style={{ color: `${PALETTE.warmInk}90` }}
          delay={0.3}
          stagger={0.03}
        />
        <SplitWords
          text={service.description}
          className="mt-4 text-sm md:text-base leading-relaxed max-w-md"
          style={{ color: `${PALETTE.warmInk}B0` }}
          delay={0.45}
          stagger={0.015}
          durationMs={700}
        />

        {service.capabilities.length > 0 && (
          <div className="relative mt-8 -mx-2 overflow-hidden">
            <Marquee
              pauseOnHover
              repeat={3}
              className="[--duration:30s] [--gap:0.5rem] py-0"
            >
              {service.capabilities.map((cap) => (
                <Pill key={cap} variant="ghost">
                  {cap}
                </Pill>
              ))}
            </Marquee>
            <div
              aria-hidden
              className="pointer-events-none absolute inset-y-0 left-0 w-12"
              style={{ background: `linear-gradient(to right, ${PALETTE.offwhiteHigh}, transparent)` }}
            />
            <div
              aria-hidden
              className="pointer-events-none absolute inset-y-0 right-0 w-12"
              style={{ background: `linear-gradient(to left, ${PALETTE.offwhiteHigh}, transparent)` }}
            />
          </div>
        )}
      </article>
    </MagicCard>
  );
}

export const DEFAULT_SERVICES: Service[] = [
  {
    key: "branding" as ServiceKey,
    title: "Brand Identity",
    tagline: "Names, logos, and systems that stand for something.",
    description:
      "We build brand systems from the inside out — voice, visual language, and the rules that make them inevitable across every surface.",
    capabilities: ["Strategy", "Identity", "Naming", "Guidelines"],
    order: 1,
  },
  {
    key: "marketing" as ServiceKey,
    title: "Marketing",
    tagline: "Campaigns that respect the audience and the work.",
    description:
      "From go-to-market to growth, we plan campaigns that feel less like marketing and more like the brand showing up well.",
    capabilities: ["Strategy", "Campaigns", "Content", "Performance"],
    order: 2,
  },
  {
    key: "digital" as ServiceKey,
    title: "Digital Products",
    tagline: "Websites and products people actually want to use.",
    description:
      "We design and build digital experiences — marketing sites, web apps, motion-led storytelling — with engineering rigor and editorial polish.",
    capabilities: ["Web", "Mobile", "Design Systems", "Motion"],
    order: 3,
  },
  {
    key: "ai" as ServiceKey,
    title: "AI Experiences",
    tagline: "Useful AI, considered design, no slop.",
    description:
      "We help teams design and ship AI-powered features that solve a real problem — not the hype-driven kind that erodes trust.",
    capabilities: ["Strategy", "Prompts", "Eval", "Interfaces"],
    order: 4,
  },
];
