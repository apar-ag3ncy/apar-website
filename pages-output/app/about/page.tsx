/**
 * app/about/page.tsx — About (`/about`)
 *
 * Server Component. Brand story, services overview, contact CTA.
 *
 * Team data is inlined here as a placeholder until `content/team.json`
 * exists. Swap the constant for `getTeam()` from `lib/content` when ready.
 */

import type { Metadata } from "next";

import { CTA } from "@/components/sections/CTA";
import { Services } from "@/components/sections/Services";
import { Container } from "@/components/ui/Container";
import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { TextAnimation } from "@/components/animations/TextAnimation";

import { getServices } from "@/lib/content";
import { buildPageMetadata, SITE } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "About",
  description:
    "Apar is a small studio doing focused work for clients who care about craft.",
  path: "/about",
});

export const dynamic = "force-static";

interface TeamMember {
  name: string;
  role: string;
  bio: string;
}

// Placeholder until content/team.json exists.
const TEAM: TeamMember[] = [
  {
    name: "Maya Rao",
    role: "Founder, Strategy",
    bio: "Fifteen years across brand and product. Previously at frog and Wieden + Kennedy.",
  },
  {
    name: "Hari Mehta",
    role: "Design Director",
    bio: "Editorial typographer with a soft spot for systems. Teaches at NID.",
  },
  {
    name: "Lina Park",
    role: "Engineering Lead",
    bio: "Built the front-end for two unicorns and one excellent independent magazine.",
  },
  {
    name: "Theo Akin",
    role: "Motion + AI",
    bio: "WebGL practitioner who thinks AI design is mostly editing problems.",
  },
];

export default function AboutPage() {
  const services = getServices();

  return (
    <>
      {/* Brand story */}
      <section className="bg-white pt-24 md:pt-40 pb-20 md:pb-32">
        <Container size="7xl">
          <ScrollReveal variant="fade" fromY={16}>
            <p className="text-xs uppercase tracking-[0.1em] text-neutral-500">
              About
            </p>
          </ScrollReveal>

          <TextAnimation
            as="h1"
            text={"A small studio,\ntaking the long way."}
            granularity="line"
            duration="hero"
            accentWords={["long"]}
            className="mt-6 font-semibold tracking-[-0.025em] leading-[0.98] text-[clamp(2.75rem,8vw,6rem)] text-[#0A0A0B]"
          />

          <div className="mt-16 md:grid md:grid-cols-12 md:gap-16">
            <div className="md:col-span-7">
              <ScrollReveal variant="fade" fromY={24}>
                <p className="text-xl md:text-2xl leading-relaxed text-[#0A0A0B] max-w-[64ch]">
                  {SITE.description} We work in tight teams, on a small number of
                  projects at a time, and we believe most of design's mistakes
                  come from going too fast.
                </p>
              </ScrollReveal>
              <ScrollReveal variant="fade" fromY={24}>
                <p className="mt-8 text-base md:text-lg leading-relaxed text-[#2A2A2D] max-w-[64ch]">
                  We don't chase trends or look like everyone else. We make
                  brands, products, and campaigns that hold up — and that the
                  people who built them are proud to talk about.
                </p>
              </ScrollReveal>
            </div>
          </div>
        </Container>
      </section>

      {/* Team */}
      <section className="bg-white border-t border-neutral-200 py-20 md:py-32">
        <Container size="7xl">
          <div className="md:grid md:grid-cols-12 md:gap-8 mb-16 md:mb-24">
            <div className="md:col-span-5">
              <ScrollReveal variant="fade" fromY={16}>
                <p className="text-xs uppercase tracking-[0.1em] text-neutral-500">
                  Team
                </p>
              </ScrollReveal>
            </div>
            <div className="md:col-span-7 mt-4 md:mt-0">
              <TextAnimation
                as="h2"
                text="Four people. One studio."
                granularity="line"
                duration="xl"
                className="font-semibold tracking-[-0.01em] leading-[1.05] text-[clamp(2.25rem,5vw,3.5rem)] text-[#0A0A0B]"
              />
            </div>
          </div>

          <ul className="grid grid-cols-1 md:grid-cols-2 gap-y-16 gap-x-8">
            {TEAM.map((m, i) => (
              <li key={m.name}>
                <ScrollReveal variant="fade" fromY={32} delay={i * 0.06}>
                  <article>
                    <h3 className="text-2xl md:text-3xl font-semibold tracking-tight text-[#0A0A0B]">
                      {m.name}
                    </h3>
                    <p className="mt-1 text-sm uppercase tracking-[0.08em] text-[#FF6B35]">
                      {m.role}
                    </p>
                    <p className="mt-4 text-base md:text-lg leading-relaxed text-[#2A2A2D] max-w-[44ch]">
                      {m.bio}
                    </p>
                  </article>
                </ScrollReveal>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* Services overview */}
      <Services
        services={services}
        eyebrow="Services"
        heading={"What we make,\nin practice."}
        layout="cards"
      />

      <CTA
        eyebrow="Working together"
        heading={"We'd like to hear\nfrom you."}
        accentWords={["like"]}
        body="Send a brief, an idea, or a question. We answer every inbound personally."
        primary={{ label: "Email the studio", href: "mailto:hello@apar.studio" }}
        secondary={{ label: "View our work", href: "/projects" }}
        theme="dark"
      />
    </>
  );
}
