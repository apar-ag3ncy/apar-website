/**
 * app/services/page.tsx — Services (`/services`)
 *
 * Server Component. Detailed breakdown of studio capabilities, process, and CTA.
 */

import type { Metadata } from "next";

import { CTA } from "@/components/sections/CTA";
import { Process } from "@/components/sections/Process";
import { Container } from "@/components/ui/Container";
import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { TextAnimation } from "@/components/animations/TextAnimation";

import { getServices } from "@/lib/content";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Services",
  description:
    "Brand identity, marketing, digital products, and AI experiences — four disciplines, one studio.",
  path: "/services",
});

export const dynamic = "force-static";

const PROCESS_STEPS = [
  {
    number: "01",
    title: "Discovery",
    description: "We learn your business, audit what exists, and align on the problem worth solving.",
  },
  {
    number: "02",
    title: "Strategy",
    description: "We define positioning, audience, and success criteria before a single pixel is placed.",
  },
  {
    number: "03",
    title: "Design",
    description: "Rapid iteration in weekly sprints. You see work early and steer it often.",
  },
  {
    number: "04",
    title: "Build",
    description: "Engineering and design work in lockstep. Production code from day one.",
  },
  {
    number: "05",
    title: "Launch & Learn",
    description: "We ship, measure, and refine. The relationship doesn't end at launch.",
  },
];

export default function ServicesPage() {
  const services = getServices();

  return (
    <>
      {/* Hero */}
      <section className="bg-white pt-24 md:pt-40 pb-20 md:pb-32">
        <Container size="7xl">
          <ScrollReveal variant="fade" fromY={16}>
            <p className="text-xs uppercase tracking-[0.1em] text-neutral-500">
              Services
            </p>
          </ScrollReveal>

          <TextAnimation
            as="h1"
            text={"Four disciplines,\none studio."}
            granularity="line"
            duration="hero"
            accentWords={["studio"]}
            className="mt-6 font-semibold tracking-[-0.025em] leading-[0.98] text-[clamp(2.75rem,8vw,6rem)] text-[#0A0A0B]"
          />

          <ScrollReveal variant="fade" fromY={24}>
            <p className="mt-8 max-w-[52ch] text-lg md:text-xl leading-relaxed text-[#2A2A2D]">
              We work across brand, marketing, product, and AI — but always with
              the same discipline: slow enough to get it right, fast enough to ship.
            </p>
          </ScrollReveal>
        </Container>
      </section>

      {/* Service detail cards */}
      <section className="bg-white border-t border-neutral-200 py-20 md:py-32">
        <Container size="7xl">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-16 md:gap-20">
            {services.map((service, i) => (
              <ScrollReveal key={service.key} variant="fade" fromY={32} delay={i * 0.08}>
                <article id={service.key} className="scroll-mt-32">
                  <p className="text-xs uppercase tracking-[0.1em] text-[#FF6B35] mb-4">
                    0{i + 1}
                  </p>
                  <h2 className="text-3xl md:text-4xl font-semibold tracking-tight text-[#0A0A0B]">
                    {service.title}
                  </h2>
                  <p className="mt-2 text-base md:text-lg text-neutral-500 italic">
                    {service.tagline}
                  </p>
                  <p className="mt-6 text-base md:text-lg leading-relaxed text-[#2A2A2D] max-w-[52ch]">
                    {service.description}
                  </p>
                  <ul className="mt-6 flex flex-wrap gap-2">
                    {service.capabilities.map((cap) => (
                      <li
                        key={cap}
                        className="px-3 py-1 text-xs font-medium tracking-wider uppercase text-neutral-500 border border-neutral-200 rounded-full"
                      >
                        {cap}
                      </li>
                    ))}
                  </ul>
                </article>
              </ScrollReveal>
            ))}
          </div>
        </Container>
      </section>

      {/* Process */}
      <section className="bg-[#FAFAFA] border-t border-neutral-200 py-20 md:py-32">
        <Container size="7xl">
          <div className="md:grid md:grid-cols-12 md:gap-16 mb-16 md:mb-24">
            <div className="md:col-span-5">
              <ScrollReveal variant="fade" fromY={16}>
                <p className="text-xs uppercase tracking-[0.1em] text-neutral-500">
                  Process
                </p>
              </ScrollReveal>
            </div>
            <div className="md:col-span-7 mt-4 md:mt-0">
              <TextAnimation
                as="h2"
                text={"How we work,\nstep by step."}
                granularity="line"
                duration="xl"
                className="font-semibold tracking-[-0.01em] leading-[1.05] text-[clamp(2.25rem,5vw,3.5rem)] text-[#0A0A0B]"
              />
            </div>
          </div>

          <ol className="grid grid-cols-1 md:grid-cols-5 gap-8 md:gap-6">
            {PROCESS_STEPS.map((step, i) => (
              <li key={step.number}>
                <ScrollReveal variant="fade" fromY={24} delay={i * 0.06}>
                  <p className="text-4xl font-semibold text-neutral-200 mb-4">{step.number}</p>
                  <h3 className="text-lg font-semibold text-[#0A0A0B] mb-2">{step.title}</h3>
                  <p className="text-sm leading-relaxed text-[#2A2A2D]">{step.description}</p>
                </ScrollReveal>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      <CTA
        eyebrow="Ready to start?"
        heading={"Let's talk about\nyour next project."}
        accentWords={["next"]}
        body="Send us a brief. We'll come back with a point of view and an honest timeline."
        primary={{ label: "Start a project", href: "/contact" }}
        secondary={{ label: "View our work", href: "/projects" }}
        theme="dark"
      />
    </>
  );
}
