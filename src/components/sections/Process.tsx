/**
 * components/sections/Process.tsx
 *
 * "How we work" section. GSAP ScrollTrigger pins the visual grid for the
 * duration of all steps. The left 3D scene stays locked; on the right, the
 * steps are stacked in the same spot and crossfade with a small vertical
 * drift as scroll progresses — so each step gets its moment without any
 * visual clipping. Once the last step has played, the pin releases and the
 * whole section moves on.
 *
 * Falls back to the procedural HeroBlob if the Spline runtime can't load.
 * On mobile (<768px) the layout reverts to a normal vertical stack.
 */

"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef } from "react";

import { WordReveal } from "@/components/animations/WordReveal";
import { HeroBlob } from "@/components/sections/HeroBlob";
import { SplineScene } from "@/components/spline/SplineScene";
import { BlurFade } from "@/components/magicui/blur-fade";
import { Container } from "@/components/ui/Container";
import { cn } from "@/lib/utils";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export interface ProcessStep {
  number: string;
  title: string;
  body: string;
}

export interface ProcessProps {
  eyebrow?: string;
  heading?: string;
  steps?: ProcessStep[];
  /** Public Spline scene URL. Falls back to HeroBlob on error / reduced-motion. */
  splineScene?: string;
}

const DEFAULT_STEPS: ProcessStep[] = [
  {
    number: "01",
    title: "Listen",
    body:
      "We start with the brief, the brand, and the people behind it. No templated discovery decks — just the questions that surface what actually matters.",
  },
  {
    number: "02",
    title: "Frame",
    body:
      "We translate ambiguity into a strategy: positioning, audience, success metrics, and the constraints we'll design within. One page, no fluff.",
  },
  {
    number: "03",
    title: "Make",
    body:
      "Two-week sprints, one dedicated team, no agency theatre. Every deliverable ships under your domain, your repo, and your name.",
  },
  {
    number: "04",
    title: "Hand off",
    body:
      "Documentation, design tokens, and the team paged into your channels for two weeks after launch. You own everything. We're a call away.",
  },
];

/** Same Spline scene URL pattern as the Hero — swap for your own. */
const DEFAULT_SCENE = "https://prod.spline.design/i8eNphGELT2tDQVT/scene.splinecode";

export function Process({
  eyebrow = "Our process",
  heading = "From brief\nto launch.",
  steps = DEFAULT_STEPS,
  splineScene = DEFAULT_SCENE,
}: ProcessProps) {
  const pinRef = useRef<HTMLDivElement>(null);
  const stepRefs = useRef<Array<HTMLDivElement | null>>([]);
  const stepCount = steps.length;

  useEffect(() => {
    const pin = pinRef.current;
    const stepEls = stepRefs.current.filter(
      (el): el is HTMLDivElement => el !== null,
    );
    if (!pin || stepEls.length === 0) return;

    const ENTER_Y = 80;
    const EXIT_Y = -80;
    const FADE_BAND = 0.22; // share of each step's slot used for fade in/out

    const mm = gsap.matchMedia();

    mm.add("(min-width: 768px)", () => {
      stepEls.forEach((el, i) => {
        gsap.set(el, {
          autoAlpha: i === 0 ? 1 : 0,
          y: i === 0 ? 0 : ENTER_Y,
        });
      });

      const st = ScrollTrigger.create({
        trigger: pin,
        start: "top top",
        end: () => `+=${stepEls.length * window.innerHeight * 0.9}`,
        pin: true,
        scrub: 0.6,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const progress = self.progress;
          const count = stepEls.length;
          stepEls.forEach((el, i) => {
            const slot = 1 / count;
            const localProgress = (progress - i * slot) / slot;
            let alpha = 0;
            let y = ENTER_Y;
            if (localProgress < 0) {
              alpha = 0;
              y = ENTER_Y;
            } else if (localProgress > 1) {
              alpha = 0;
              y = EXIT_Y;
            } else if (localProgress < FADE_BAND) {
              const t = localProgress / FADE_BAND;
              alpha = t;
              y = ENTER_Y * (1 - t);
            } else if (localProgress > 1 - FADE_BAND) {
              const t = (1 - localProgress) / FADE_BAND;
              alpha = t;
              y = EXIT_Y * (1 - t);
            } else {
              alpha = 1;
              y = 0;
            }
            gsap.set(el, { autoAlpha: alpha, y });
          });
        },
      });

      return () => st.kill();
    });

    mm.add("(max-width: 767px)", () => {
      stepEls.forEach((el) =>
        gsap.set(el, { autoAlpha: 1, y: 0, clearProps: "transform,opacity" }),
      );
    });

    return () => mm.revert();
  }, [stepCount]);

  return (
    <section
      id="process"
      className="relative py-16 md:py-24"
      style={{ background: "#FAF7F2", color: "#1A0F08" }}
      aria-labelledby="process-heading"
    >
      <Container size="7xl">
        {/* Section header — scrolls normally before the pin engages */}
        <div className="md:grid md:grid-cols-12 md:gap-8 mb-16 md:mb-24">
          <div className="md:col-span-5">
            <BlurFade>
              <p className="text-xs uppercase tracking-[0.18em] text-neutral-500">
                {eyebrow}
              </p>
            </BlurFade>
          </div>
          <div className="md:col-span-7 mt-4 md:mt-0">
            <WordReveal
              text={heading}
              as="h2"
              id="process-heading"
              delay={0.05}
              stagger={0.05}
              className="font-semibold tracking-[-0.01em] leading-[1.05] text-[clamp(2.25rem,5vw,3.5rem)] text-[#0A0A0B]"
            />
          </div>
        </div>

        {/*
          Pinned area. On desktop the section locks here while steps crossfade
          in-place on the right side. Nothing is clipped — each step's window
          is the full pinned viewport.
        */}
        <div
          ref={pinRef}
          className="md:grid md:grid-cols-12 md:gap-12 md:h-[85vh] md:items-stretch"
        >
          {/* Visual rail — sits inside the pinned area */}
          <div className="md:col-span-6 h-[60vh] md:h-full mb-12 md:mb-0">
            <SplineScene
              scene={splineScene}
              className="h-full w-full"
              fallback={
                <HeroBlob className="pointer-events-none absolute inset-0 opacity-90" />
              }
              errorFallback={
                <HeroBlob className="pointer-events-none absolute inset-0 opacity-90" />
              }
            />
          </div>

          {/* Steps rail — stacked in-place on desktop, normal flow on mobile */}
          <div className="md:col-span-6 md:relative md:h-full">
            {steps.map((step, i) => (
              <div
                key={step.number}
                ref={(el) => {
                  stepRefs.current[i] = el;
                }}
                className={cn(
                  "md:absolute md:inset-0 md:flex md:items-center will-change-[transform,opacity]",
                  i !== 0 && "mt-16 md:mt-0",
                )}
              >
                <ProcessStepCard step={step} />
              </div>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}

function ProcessStepCard({ step }: { step: ProcessStep }) {
  return (
    <article className="group relative md:w-full">
      <div className="flex items-baseline gap-6 mb-5">
        <span className="font-mono text-sm text-neutral-400 tracking-wide">
          {step.number}
        </span>
        <span
          className={cn(
            "h-px flex-1 origin-left bg-neutral-200 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]",
            "group-hover:bg-[#FF6B35] scale-x-100",
          )}
        />
      </div>
      <h3 className="text-3xl md:text-5xl font-semibold tracking-tight text-[#0A0A0B] mb-4">
        {step.title}
      </h3>
      <p className="text-base md:text-lg text-neutral-500 leading-relaxed max-w-md">
        {step.body}
      </p>
    </article>
  );
}
