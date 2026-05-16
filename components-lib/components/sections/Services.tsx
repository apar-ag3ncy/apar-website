/**
 * components/sections/Services.tsx
 *
 * Service pillars grid. Four cards, one per service key (branding, marketing,
 * digital, ai), with a staggered scroll-in.
 *
 * Layout strategies (per DESIGN_SYSTEM.md §8 — asymmetric balance):
 *   - "cards"     Standard 2×2 grid. Safe default.
 *   - "editorial" Cards alternate column-span and start-offset so the grid
 *                 reads asymmetrically. Use on home page.
 */

"use client";

import { motion } from "framer-motion";

import { Badge } from "@/components/ui/Badge";
import { Container } from "@/components/ui/Container";
import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { TextAnimation } from "@/components/animations/TextAnimation";
import { fadeIn, staggerContainer } from "@/lib/animations";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import type { Service, ServiceKey } from "@/types";

export interface ServicesProps {
  services: Service[];
  /** Eyebrow label above the section heading. */
  eyebrow?: string;
  /** Section heading. */
  heading?: string;
  /** Layout variant. */
  layout?: "cards" | "editorial";
}

/**
 * @example
 *   <Services
 *     services={SERVICES}
 *     eyebrow="What we do"
 *     heading={"Four services,\none discipline."}
 *     layout="editorial"
 *   />
 */
export function Services({
  services,
  eyebrow = "What we do",
  heading = "Four services,\none discipline.",
  layout = "cards",
}: ServicesProps) {
  const sorted = [...services].sort((a, b) => a.order - b.order);

  return (
    <section id="services" className="bg-white text-[#0A0A0B] py-24 md:py-40" aria-labelledby="services-heading">
      <Container size="7xl">
        {/* Section header */}
        <div className="md:grid md:grid-cols-12 md:gap-8 mb-16 md:mb-24">
          <div className="md:col-span-5">
            <ScrollReveal variant="fade" fromY={16}>
              <p className="text-xs uppercase tracking-[0.1em] text-neutral-500">
                {eyebrow}
              </p>
            </ScrollReveal>
          </div>
          <div className="md:col-span-7 mt-4 md:mt-0">
            <TextAnimation
              as="h2"
              text={heading}
              granularity="line"
              duration="xl"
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

/* =========================================================================
 * Internal grid — extracted so the stagger container can own its own
 * scroll trigger without coupling to the parent.
 * =======================================================================*/

function ServicesGrid({ services, layout }: { services: Service[]; layout: "cards" | "editorial" }) {
  const { ref, hasBeenInView } = useScrollAnimation<HTMLDivElement>({
    rootMargin: "0px 0px -15% 0px",
  });

  if (layout === "editorial") {
    return (
      <motion.div
        ref={ref}
        variants={staggerContainer({ stagger: "loose" })}
        initial="hidden"
        animate={hasBeenInView ? "show" : "hidden"}
        className="grid grid-cols-1 md:grid-cols-12 gap-y-12 md:gap-y-32 gap-x-8"
      >
        {services.map((s, i) => (
          <motion.div
            key={s.key}
            variants={fadeIn({ fromY: 60 })}
            // Editorial offsets — alternates left/right column starts.
            className={[
              "md:col-span-6",
              i % 2 === 0 ? "md:col-start-1" : "md:col-start-7",
              i % 2 === 0 ? "md:mt-0" : "md:mt-24",
            ].join(" ")}
          >
            <ServiceCard service={s} index={i} />
          </motion.div>
        ))}
      </motion.div>
    );
  }

  return (
    <motion.div
      ref={ref}
      variants={staggerContainer({ stagger: "loose" })}
      initial="hidden"
      animate={hasBeenInView ? "show" : "hidden"}
      className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-16"
    >
      {services.map((s, i) => (
        <motion.div key={s.key} variants={fadeIn({ fromY: 60 })}>
          <ServiceCard service={s} index={i} />
        </motion.div>
      ))}
    </motion.div>
  );
}

/* =========================================================================
 * Single service card
 * =======================================================================*/

function ServiceCard({ service, index }: { service: Service; index: number }) {
  const numberLabel = (index + 1).toString().padStart(2, "0");
  return (
    <article className="group">
      <div className="flex items-baseline gap-6 mb-6">
        <span className="font-mono text-sm text-neutral-400 tracking-wide">
          {numberLabel}
        </span>
        <span className="h-px flex-1 bg-neutral-200 group-hover:bg-[#FF6B35] transition-colors duration-500" />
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
        <ul className="mt-6 flex flex-wrap gap-2">
          {service.capabilities.map((cap) => (
            <li key={cap}>
              <Badge>{cap}</Badge>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}

/* =========================================================================
 * Default content — handy for early scaffolding before content/services.json
 * lands. Import and pass to <Services services={DEFAULT_SERVICES} />.
 * =======================================================================*/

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
