/**
 * components/sections/Services.tsx
 *
 * Service pillars grid. Rebuilt with shadcn + Magic UI primitives.
 *
 * Layout strategies (preserved from the original API):
 *   - "cards"     Standard 2-column grid.
 *   - "editorial" Cards alternate column-span and start-offset so the grid
 *                 reads asymmetrically. Used on the home page.
 */

"use client";

import { WordReveal } from "@/components/animations/WordReveal";
import { BlurFade } from "@/components/magicui/blur-fade";
import { BorderBeam } from "@/components/magicui/border-beam";
import { MagicCard } from "@/components/magicui/magic-card";
import { Marquee } from "@/components/magicui/marquee";
import { Container } from "@/components/ui/Container";
import { cn } from "@/lib/utils";
import type { Service, ServiceKey } from "@/types";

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

  return (
    <section
      id="services"
      className="relative bg-white text-[#0A0A0B] py-24 md:py-40"
      aria-labelledby="services-heading"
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
              id="services-heading"
              delay={0.05}
              stagger={0.05}
              className="font-semibold tracking-[-0.01em] leading-[1.05] text-[clamp(2.25rem,5vw,3.5rem)] text-[#0A0A0B]"
            />
          </div>
        </div>

        {/* Cards */}
        <ServicesGrid services={sorted} layout={layout} />
      </Container>
    </section>
  );
}

function ServicesGrid({ services, layout }: { services: Service[]; layout: "cards" | "editorial" }) {
  if (layout === "editorial") {
    return (
      <div className="grid grid-cols-1 md:grid-cols-12 gap-y-12 md:gap-y-32 gap-x-8">
        {services.map((s, i) => (
          <div
            key={s.key}
            className={cn(
              "md:col-span-6",
              i % 2 === 0 ? "md:col-start-1" : "md:col-start-7",
              i % 2 === 0 ? "md:mt-0" : "md:mt-24",
            )}
          >
            <BlurFade delay={0.05 * i} yOffset={24}>
              <ServiceCard service={s} index={i} accent={i === 0} />
            </BlurFade>
          </div>
        ))}
      </div>
    );
  }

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
      <article className="relative rounded-2xl border border-neutral-200 bg-white p-8 md:p-10 overflow-hidden">
        {accent && <BorderBeam size={220} duration={14} colorFrom="#FF6B35" colorTo="#FFB088" />}

        <div className="flex items-baseline gap-6 mb-6">
          <span className="font-mono text-sm text-neutral-400 tracking-wide">
            {numberLabel}
          </span>
          <span className="h-px flex-1 bg-neutral-200 transition-colors duration-500 group-hover:bg-[#FF6B35]" />
        </div>

        <h3 className="text-3xl md:text-4xl font-semibold tracking-tight text-[#0A0A0B] mb-3">
          {service.title}
        </h3>
        <p className="text-base md:text-lg text-neutral-500 leading-relaxed max-w-md">
          {service.tagline}
        </p>
        <p className="mt-4 text-sm md:text-base text-[#2A2A2D] leading-relaxed max-w-md">
          {service.description}
        </p>

        {service.capabilities.length > 0 && (
          <div className="relative mt-8 -mx-2 overflow-hidden">
            <Marquee
              pauseOnHover
              repeat={3}
              className="[--duration:30s] [--gap:0.5rem] py-0"
            >
              {service.capabilities.map((cap) => (
                <span
                  key={cap}
                  className="inline-flex items-center rounded-full border border-neutral-200 bg-neutral-50/60 px-3 py-1 text-xs font-medium uppercase tracking-[0.08em] text-neutral-600"
                >
                  {cap}
                </span>
              ))}
            </Marquee>
            {/* Edge fades */}
            <div aria-hidden className="pointer-events-none absolute inset-y-0 left-0 w-12 bg-gradient-to-r from-white to-transparent" />
            <div aria-hidden className="pointer-events-none absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-white to-transparent" />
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
