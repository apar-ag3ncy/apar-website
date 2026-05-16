/**
 * components/sections/Process.tsx
 *
 * "How we work" section. A sticky 3D scene pins on one side while the four
 * process steps scroll past on the other. The scene's rotation is tied to
 * scroll progress through the section via SplineScene's `scrollRotate` mode.
 *
 * Falls back to the procedural HeroBlob if the Spline runtime can't load.
 */

"use client";

import { useRef } from "react";

import { WordReveal } from "@/components/animations/WordReveal";
import { HeroBlob } from "@/components/sections/HeroBlob";
import { SplineScene } from "@/components/spline/SplineScene";
import { BlurFade } from "@/components/magicui/blur-fade";
import { Container } from "@/components/ui/Container";
import { cn } from "@/lib/utils";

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
  const sectionRef = useRef<HTMLElement>(null);

  return (
    <section
      ref={sectionRef}
      id="process"
      className="relative bg-white text-[#0A0A0B] py-24 md:py-40 overflow-hidden"
      aria-labelledby="process-heading"
    >
      <Container size="7xl">
        {/* Section header */}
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

        {/* Sticky-visual layout. The 3D pins; text scrolls past. */}
        <div className="md:grid md:grid-cols-12 md:gap-12 relative">
          {/* Visual rail */}
          <div className="md:col-span-6 md:sticky md:top-24 self-start h-[60vh] md:h-[80vh] mb-12 md:mb-0">
            <SplineScene
              scene={splineScene}
              targetRef={sectionRef}
              scrollRotate
              maxRotation={120}
              className="h-full w-full"
              fallback={
                <HeroBlob className="pointer-events-none absolute inset-0 opacity-90" />
              }
              errorFallback={
                <HeroBlob className="pointer-events-none absolute inset-0 opacity-90" />
              }
            />
          </div>

          {/* Steps rail */}
          <div className="md:col-span-6 space-y-16 md:space-y-32">
            {steps.map((step, i) => (
              <ProcessStepCard key={step.number} step={step} index={i} />
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}

function ProcessStepCard({ step, index }: { step: ProcessStep; index: number }) {
  return (
    <BlurFade delay={0.05 * index} yOffset={32}>
      <article className="group relative">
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
        <h3 className="text-3xl md:text-4xl font-semibold tracking-tight text-[#0A0A0B] mb-3">
          {step.title}
        </h3>
        <p className="text-base md:text-lg text-neutral-500 leading-relaxed max-w-md">
          {step.body}
        </p>
      </article>
    </BlurFade>
  );
}
